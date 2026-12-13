const crypto=require('node:crypto');
const LANGUAGES=['hi-IN','gu-IN','en-IN','en-US'];
const SPEAKERS=['Aoede','Charon','Fenrir','Puck','Kore','Leda'];
const DELIVERIES=['natural','sales','social','empathetic','energetic','documentary','dramatic','calm'];
const MODELS=['gemini-2.5-flash-tts','gemini-2.5-pro-tts','gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'];
const idPattern=/^vo_[a-f0-9]{64}$/;
function normalizeRequest(raw){
 if(!raw||typeof raw.text!=='string'||!raw.text.trim()||Buffer.byteLength(raw.text,'utf8')>30000)throw Error('Use plain narration of 1–30,000 UTF-8 bytes.');
 if(/<\/?[a-z][^>]*>/i.test(raw.text))throw Error('Use plain text, without SSML or markup.');
 const request={text:raw.text,title:raw.title??'voiceover',languageCode:raw.languageCode,speaker:raw.speaker??'Aoede',delivery:raw.delivery??'social',modelName:raw.modelName??MODELS[0],direction:raw.direction??'',finalSpeed:raw.finalSpeed??1.2};
 if(!LANGUAGES.includes(request.languageCode)||!SPEAKERS.includes(request.speaker)||!DELIVERIES.includes(request.delivery)||!MODELS.includes(request.modelName))throw Error('Unsupported language, speaker, delivery or model.');
 if(typeof request.title!=='string'||!request.title.trim()||request.title.length>100)throw Error('Use a recording title of 1–100 characters.');
 if(typeof request.direction!=='string'||Buffer.byteLength(request.direction,'utf8')>2000)throw Error('Direction must be at most 2,000 UTF-8 bytes.');
 if(typeof request.finalSpeed!=='number'||!Number.isFinite(request.finalSpeed)||request.finalSpeed<.75||request.finalSpeed>2)throw Error('Final speed must be between 0.75× and 2.00×.');
 return request;
}
function createVoiceoverApi({db,allowedUid,bucket,now=Date.now}){
 function authorize(identity,write=false){
  if(!identity?.uid)throw Error('Connect your Invincible account first.');
  if(!identity.scope?.includes('creator.read')||(write&&!identity.scope.includes('creator.write')))throw Error('The connection does not have the required Creator scope.');
  if(!allowedUid)throw Error('Connector voiceover is not activated on this backend yet.');
  if(identity.uid!==allowedUid)throw Error('Voiceover generation is not enabled for this account.');
 }
 const jobs=uid=>db.collection('_creatorVoiceoverJobs').doc(uid).collection('jobs');
 async function generate(identity,raw){
  authorize(identity,true);
  const request=normalizeRequest(raw),key=raw.idempotencyKey;
  if(typeof key!=='string'||!/^[A-Za-z0-9_-]{8,100}$/.test(key))throw Error('Use a stable idempotencyKey of 8–100 letters, numbers, underscores or hyphens.');
  const digest=crypto.createHash('sha256').update(JSON.stringify(request)).digest('hex');
  const jobId='vo_'+crypto.createHash('sha256').update(identity.uid+'\0'+key).digest('hex'),ref=jobs(identity.uid).doc(jobId);
  return db.runTransaction(async tx=>{
   const snap=await tx.get(ref);
   if(snap.exists){const old=snap.data();if(old.requestHash!==digest)throw Error('This idempotencyKey belongs to different narration/settings. Use a new key for a new recording.');return{jobId,status:old.status,deduplicated:true};}
   // Do not accept a paid job unless private output storage has been configured.
   if(!bucket)throw Error('Private Creator recording storage is not configured.');
   tx.set(ref,{ownerUid:identity.uid,request,requestHash:digest,status:'queued',createdAtMs:now()});
   return{jobId,status:'queued',deduplicated:false};
  });
 }
 async function retrieve(identity,jobId){
  authorize(identity);
  if(!idPattern.test(jobId))throw Error('Invalid recording job ID.');
  const snap=await jobs(identity.uid).doc(jobId).get();
  if(!snap.exists||snap.data().ownerUid!==identity.uid)throw Error('Recording job was not found.');
  const job=snap.data(),result={jobId,status:job.status,createdAtMs:job.createdAtMs,settings:job.request};
  if(job.status==='failed')result.error=job.error||'Generation failed. No automatic paid retry was made.';
  if(job.status==='running'&&now()-job.startedAtMs>12*60*1000){result.status='interrupted';result.error='Generation did not confirm completion. This job will not automatically regenerate. Check storage/backend before requesting a new paid recording.';}
  if(job.status==='queued'&&now()-job.createdAtMs>12*60*1000)result.warning='The voiceover worker has not claimed this job. Check the deployed worker before submitting another recording.';
  if(job.status==='completed'){
   const expectedPath=`creatorVoiceovers/${identity.uid}/${jobId}.mp3`;
   if(job.output?.path!==expectedPath||!bucket)throw Error('The private recording output is unavailable.');
   const expiresAtMs=now()+15*60*1000;
   const [downloadUrl]=await bucket.file(expectedPath).getSignedUrl({version:'v4',action:'read',expires:expiresAtMs,responseType:'audio/mpeg',responseDisposition:'attachment'});
   result.recording={filename:job.output.filename,mimeType:'audio/mpeg',durationSeconds:job.output.durationSeconds,finalSpeed:job.output.finalSpeed,speedApplied:true,playbackRate:1,sha256:job.output.sha256,bytes:job.output.bytes,downloadUrl,expiresAtMs};
  }
  return result;
 }
 return{generate,retrieve};
}
module.exports={createVoiceoverApi,normalizeRequest,LANGUAGES,SPEAKERS,DELIVERIES,MODELS};
