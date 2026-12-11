const crypto=require('node:crypto');
// The worker is dependency-injected so claim, retry and output guards can be tested
// without Google synthesis, credentials, Firebase or paid requests.
async function processVoiceoverJob({ref,uid,jobId,db,bucket,assertAccount,generateRecording,retimeMp3,measureMp3,now=Date.now}){
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||!/^vo_[a-f0-9]{64}$/.test(jobId))throw Error('Invalid voiceover job path.');
 const job=await db.runTransaction(async tx=>{
  const snap=await tx.get(ref);if(!snap.exists)return null;
  const data=snap.data();if(data.ownerUid!==uid)throw Error('Voiceover job ownership mismatch.');
  if(data.status!=='queued')return null;
  tx.update(ref,{status:'running',startedAtMs:now()});return data;
 });
 if(!job)return{skipped:true};
 try{
  // Retain the exact browser backend account restriction and hourly usage lock.
  assertAccount({auth:{uid}});
  if(!bucket)throw Error('Private Creator recording storage is not configured.');
  const r=job.request;
  if(!r||typeof r.text!=='string'||!r.text.trim()||Buffer.byteLength(r.text,'utf8')>30000||/<\/?[a-z][^>]*>/i.test(r.text))throw Error('Use plain text narration without SSML.');
  if(!['hi-IN','gu-IN','en-IN','en-US'].includes(r.languageCode)||!['Aoede','Charon','Fenrir','Puck','Kore','Leda'].includes(r.speaker)||!['natural','sales','social','empathetic','energetic','documentary','dramatic','calm'].includes(r.delivery)||!['gemini-2.5-flash-tts','gemini-2.5-pro-tts','gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'].includes(r.modelName))throw Error('Unsupported voiceover settings.');
  if(typeof r.finalSpeed!=='number'||!Number.isFinite(r.finalSpeed)||r.finalSpeed<.75||r.finalSpeed>2)throw Error('Invalid final speed.');
  const recorded=await generateRecording({auth:{uid},data:{text:r.text,title:r.title,engine:'gemini',mode:'text',languageCode:r.languageCode,voiceName:`${r.languageCode}-Gemini-${r.speaker}`,modelName:r.modelName,delivery:r.delivery,direction:r.direction,speed:1,pitch:0,volume:0,paragraphPause:0}});
  const original=Buffer.from(recorded.audioBase64,'base64');
  if(!original.length||original.length>15*1024*1024||!Number.isFinite(recorded.durationSeconds)||recorded.durationSeconds<=0)throw Error('The synthesis backend returned invalid audio.');
  // Gemini runs at natural pace; apply the requested final speed exactly once.
  const audio=r.finalSpeed===1?original:await retimeMp3(original,r.finalSpeed);
  const durationSeconds=await measureMp3(audio);
  if(!audio.length||audio.length>15*1024*1024||durationSeconds>600)throw Error('The final recording exceeds the audio limits.');
  const path=`creatorVoiceovers/${uid}/${jobId}.mp3`,filename=recorded.filename.replace(/\.mp3$/i,'')+`-${r.finalSpeed.toFixed(2)}x.mp3`;
  const output={path,filename,durationSeconds,finalSpeed:r.finalSpeed,sha256:crypto.createHash('sha256').update(audio).digest('hex'),bytes:audio.length};
  await bucket.file(path).save(audio,{resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'audio/mpeg',cacheControl:'private, no-store',metadata:{ownerUid:uid,jobId,sha256:output.sha256,finalSpeed:String(r.finalSpeed)}}});
  await ref.update({status:'completed',completedAtMs:now(),output});
  return{completed:true,output};
 }catch(error){
  const messages={ 'permission-denied':'Voiceover is not enabled for this account.', 'failed-precondition':'Google TTS is unavailable. Check activation, billing, account configuration and permissions.', 'resource-exhausted':'Voiceover quota or the active recording limit was reached.', 'invalid-argument':'The voiceover backend rejected these settings.' };
  await ref.update({status:'failed',failedAtMs:now(),error:(messages[error.code]||'The recording could not be confirmed. Check backend configuration and private output storage before starting a new paid job.')+' No automatic paid retry was made.'});
  return{failed:true};
 }
}
module.exports={processVoiceoverJob};
