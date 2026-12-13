const test=require('node:test');
const assert=require('node:assert/strict');
const {createVoiceoverApi,normalizeRequest}=require('../src/creator/voiceover-jobs');
const {processVoiceoverJob}=require('../../functions-tts/src/tts-jobs-core');
function fixture(){
 const records=new Map(),files=new Map();let serial=Promise.resolve(),paid=0,retimes=0,time=1000;
 function reference(path){return{path,collection:name=>reference(path+'/'+name),doc:id=>reference(path+'/'+id),get:async()=>({exists:records.has(path),data:()=>structuredClone(records.get(path))}),update:async data=>{records.set(path,{...records.get(path),...structuredClone(data)});}};}
 const db={collection:name=>reference(name),runTransaction:fn=>{const result=serial.then(()=>fn({get:ref=>ref.get(),set:(ref,data)=>records.set(ref.path,structuredClone(data)),update:(ref,data)=>ref.update(data)}));serial=result.catch(()=>{});return result;}};
 const bucket={file:path=>({save:async(bytes,options)=>{assert.equal(options.preconditionOpts.ifGenerationMatch,0);if(files.has(path))throw Error('Already exists');files.set(path,{bytes,options});},getSignedUrl:async options=>{assert.equal(options.action,'read');return['https://private.test/'+path+'?expires='+options.expires];}})};
 const identity={uid:'owner',scope:['creator.read','creator.compile','creator.write']};
 const api=createVoiceoverApi({db,bucket,allowedUid:'owner',now:()=>time});
 const request={text:'સપનાં બદલાય છે. Extra Income.',languageCode:'gu-IN',idempotencyKey:'opening-gu-v1'};
 const worker=async(jobId,overrides={})=>processVoiceoverJob({ref:db.collection('_creatorVoiceoverJobs').doc(identity.uid).collection('jobs').doc(jobId),uid:identity.uid,jobId,db,bucket,assertAccount:({auth})=>{if(auth.uid!=='owner')throw Error('Denied');},generateRecording:async input=>{paid++;assert.equal(input.data.speed,1);assert.equal(input.data.mode,'text');assert.equal(input.data.voiceName,'gu-IN-Gemini-Aoede');assert.equal(input.data.delivery,'social');return{audioBase64:Buffer.from('original mp3').toString('base64'),filename:'voiceover.mp3',durationSeconds:12};},retimeMp3:async(audio,speed)=>{retimes++;assert.equal(speed,1.2);return Buffer.from('final mp3');},measureMp3:async audio=>audio.toString()==='original mp3'?12:10,now:()=>time,...overrides});
 return{api,identity,request,worker,db,records,files,bucket,get paid(){return paid;},get retimes(){return retimes;},advance:()=>{time+=13*60*1000;}};
}
test('plain-text contract retains exact Unicode, defaults and byte limits',()=>{
 const f=fixture(),request=normalizeRequest(f.request);assert.equal(request.text,f.request.text);assert.equal(request.finalSpeed,1.2);assert.equal(request.speaker,'Aoede');
 assert.throws(()=>normalizeRequest({...f.request,text:'અ'.repeat(10001)}),/UTF-8/);
 for(const text of ['<speak>Hello</speak>','<break time="1s"/>'])assert.throws(()=>normalizeRequest({...f.request,text}),/SSML/);
 for(const overrides of [{languageCode:'xx'},{speaker:'Unknown'},{delivery:'other'},{finalSpeed:NaN},{finalSpeed:.1},{direction:'અ'.repeat(668)}])assert.throws(()=>normalizeRequest({...f.request,...overrides}));
});
test('concurrent repeated submissions create one job and reject changed recipes',async()=>{
 const f=fixture(),results=await Promise.all(Array.from({length:8},()=>f.api.generate(f.identity,f.request)));
 assert.equal(new Set(results.map(x=>x.jobId)).size,1);assert.equal(results.filter(x=>!x.deduplicated).length,1);assert.equal(f.records.size,1);assert.equal(f.paid,0);
 await assert.rejects(()=>f.api.generate(f.identity,{...f.request,text:'Changed'}),/different narration/);
});
test('account and scope restrictions apply before enqueue or retrieval',async()=>{
 const f=fixture();for(const identity of [null,{...f.identity,uid:'other'},{...f.identity,scope:['creator.read']}])await assert.rejects(()=>f.api.generate(identity,f.request));
 const unconfigured=createVoiceoverApi({db:f.db,bucket:f.bucket,allowedUid:''});await assert.rejects(()=>unconfigured.generate(f.identity,f.request),/not activated/);
 const noStorage=createVoiceoverApi({db:f.db,allowedUid:'owner'});await assert.rejects(()=>noStorage.generate(f.identity,f.request),/storage/);
 const {jobId}=await f.api.generate(f.identity,f.request);await assert.rejects(()=>f.api.retrieve({...f.identity,uid:'other'},jobId));await assert.rejects(()=>f.api.retrieve(f.identity,'../bad'));
});
test('complete generate-to-retrieve flow applies final speed once and renews links without synthesis',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request);
 assert.equal((await f.api.retrieve(f.identity,jobId)).status,'queued');await f.worker(jobId);
 const first=await f.api.retrieve(f.identity,jobId);assert.equal(first.status,'completed');assert.equal(first.recording.durationSeconds,10);assert.equal(first.recording.finalSpeed,1.2);assert.equal(first.recording.playbackRate,1);assert.equal(first.recording.speedApplied,true);assert.match(first.recording.sha256,/^[a-f0-9]{64}$/);assert.ok(!JSON.stringify(first).includes('audioBase64'));
 f.advance();const second=await f.api.retrieve(f.identity,jobId);assert.notEqual(first.recording.downloadUrl,second.recording.downloadUrl);
 await f.worker(jobId);await f.api.generate(f.identity,f.request);assert.equal(f.paid,1);assert.equal(f.retimes,1);assert.equal(f.files.size,1);
});
test('duplicate event delivery cannot pay for the same job twice',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request);await Promise.all([f.worker(jobId),f.worker(jobId)]);assert.equal(f.paid,1);assert.equal(f.retimes,1);
});
test('natural final speed skips retiming',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,{...f.request,finalSpeed:1});await f.worker(jobId);assert.equal(f.retimes,0);assert.equal((await f.api.retrieve(f.identity,jobId)).recording.durationSeconds,12);
});
test('backend denial, quota and generation errors are terminal and never automatically retried',async()=>{
 for(const code of ['permission-denied','resource-exhausted','failed-precondition','internal']){
  const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request);let calls=0;
  const generateRecording=async()=>{calls++;throw Object.assign(Error('sensitive backend detail'),{code});};
  await f.worker(jobId,{generateRecording});await f.worker(jobId,{generateRecording});assert.equal(calls,1);
  const failed=await f.api.retrieve(f.identity,jobId);assert.equal(failed.status,'failed');assert.match(failed.error,/No automatic paid retry/);assert.ok(!failed.error.includes('sensitive'));assert.equal(f.files.size,0);
 }
});
test('account and storage failures stop the worker before paid synthesis',async()=>{
 for(const overrides of [{assertAccount:()=>{throw Error('Denied');}},{bucket:null}]){
  const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request);await f.worker(jobId,overrides);assert.equal(f.paid,0);assert.equal((await f.api.retrieve(f.identity,jobId)).status,'failed');
 }
});
test('an interrupted claim remains non-retryable and is reported honestly',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request),ref=f.db.collection('_creatorVoiceoverJobs').doc('owner').collection('jobs').doc(jobId);
 await ref.update({status:'running',startedAtMs:1000});f.advance();assert.equal((await f.api.retrieve(f.identity,jobId)).status,'interrupted');await f.worker(jobId);assert.equal(f.paid,0);
});
test('retrieval never signs a foreign output path',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request),ref=f.db.collection('_creatorVoiceoverJobs').doc('owner').collection('jobs').doc(jobId);
 await ref.update({status:'completed',output:{path:'creatorVoiceovers/other/stolen.mp3'}});await assert.rejects(()=>f.api.retrieve(f.identity,jobId),/unavailable/);
});
test('storage failure never returns a completed recording or repeats synthesis',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request);
 const bucket={file:()=>({save:async()=>{throw Error('Storage denied');}})};
 await f.worker(jobId,{bucket});await f.worker(jobId,{bucket});assert.equal(f.paid,1);assert.equal((await f.api.retrieve(f.identity,jobId)).status,'failed');
});
test('the returned duration comes from decoding the final MP3',async()=>{
 const f=fixture(),{jobId}=await f.api.generate(f.identity,f.request);
 await f.worker(jobId,{measureMp3:async bytes=>{assert.equal(bytes.toString(),'final mp3');return 9.987;}});
 assert.equal((await f.api.retrieve(f.identity,jobId)).recording.durationSeconds,9.987);
});

test('3.8 is opt-in with independent job identity; existing completed 2.5 recording is immutable',async()=>{
 const f=fixture(),legacy=await f.api.generate(f.identity,f.request);await f.worker(legacy.jobId);
 const before=await f.api.retrieve(f.identity,legacy.jobId);
 assert.equal(before.settings.modelName,'gemini-2.5-flash-tts');
 const recipe={...f.request,modelName:'gemini-3.8-flash-tts'};
 await assert.rejects(()=>f.api.generate(f.identity,recipe),/different narration/);
 const fresh=await f.api.generate(f.identity,{...recipe,idempotencyKey:'gemini38-gu-canary'});
 assert.notEqual(fresh.jobId,legacy.jobId);
 await f.worker(fresh.jobId,{generateRecording:async input=>{
  assert.equal(input.data.modelName,'gemini-3.8-flash-tts');assert.equal(input.data.speed,1);assert.equal(input.data.voiceName,'gu-IN-Gemini-Aoede');
  return {audioBase64:Buffer.from('new source').toString('base64'),filename:'gemini38.mp3',durationSeconds:12};
 }});
 const after=await f.api.retrieve(f.identity,legacy.jobId),next=await f.api.retrieve(f.identity,fresh.jobId);
 assert.equal(after.recording.sha256,before.recording.sha256);assert.equal(after.recording.finalSpeed,1.2);
 assert.equal(next.recording.finalSpeed,1.2);assert.equal(next.recording.playbackRate,1);assert.equal(f.retimes,2);
});
