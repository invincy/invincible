const {createHash,randomUUID}=require('node:crypto');
const {HttpsError}=require('firebase-functions/v2/https');
const projectId=value=>{if(typeof value!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(value))throw Error('Invalid project ID.');return value;};
const ACTIVE=['dispatching','queued','rendering'];
const jobId=value=>{if(typeof value!=='string'||!/^render-[a-f0-9]{40}$/.test(value))throw Error('Invalid render job.');return value;};
function validateSnapshot(draft,project){
 const manifest=draft?.manifest;
 if(![1,2].includes(manifest?.schemaVersion)||!Array.isArray(manifest.scenes)||!manifest.scenes.length||manifest.scenes.length>100)throw Error('Save a video with 1–100 scenes first.');
 if(!['9:16','16:9'].includes(manifest.aspectRatio)||manifest.fps!==30)throw Error('Cloud export supports portrait or landscape at 30 fps.');
 for(const scene of manifest.scenes)if(!Number.isFinite(scene.startSeconds)||scene.startSeconds<0||!Number.isFinite(scene.durationSeconds)||scene.durationSeconds<=0||scene.startSeconds+scene.durationSeconds>600)throw Error('The video must fit within ten minutes.');
 const snapshot={manifest,brands:draft.brands,mapAssets:project.historicalMap?.visual?.assets||[]};
 if(Buffer.byteLength(JSON.stringify(snapshot))>900000)throw Error('Render snapshot must fit within 900 KB.');
 function visit(value){
  if(!value||typeof value!=='object')return;
  for(const [key,item]of Object.entries(value)){
   if(['fileId','cloudAssetId'].includes(key)&&item&&!/^cloud-[a-f0-9]{64}$/.test(item))throw Error('Upload local media to the private library before cloud export.');
   if(['url','src'].includes(key)&&typeof item==='string'&&/^(blob:|file:|data:|javascript:|http:|https:\/\/(localhost|127\.|\[::1\]))/i.test(item))throw Error('Cloud export cannot access local or embedded media. Upload it to your private library.');
   if(key==='storagePath'&&item)throw Error('Re-add legacy map artwork from the shared media library before cloud export.');
   visit(item);
  }
 }
 visit(snapshot);return structuredClone(snapshot);
}
function publicJob(job){const {id,projectId,revision,status,progress=0,error='',createdAt,updatedAt,output=null}=job;return{id,projectId,revision,status,progress,error,createdAt,updatedAt,output};}
async function expireStalled(db,ref,now){return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)return null;const job=snap.data();if(ACTIVE.includes(job.status)&&now-job.updatedAt>(job.status==='dispatching'?120000:35*60*1000)){job.status='failed';job.error='The cloud worker stopped responding. Retry the render.';job.updatedAt=now;tx.update(ref,{status:job.status,error:job.error,updatedAt:now});}return publicJob(job);});}
async function handleRender(request,{db,bucket,enqueue,enabled=false,now=()=>Date.now()}){
 if(!request.auth)throw new HttpsError('unauthenticated','Sign in to render your video.');
 const uid=request.auth.uid,data=request.data||{},account=db.collection('_creatorMedia').doc(uid),jobs=account.collection('renders');
 try{
  if(data.action==='capabilities')return {available:enabled,engine:'native-studio-hyperframes',maxSeconds:600,maxActive:1,message:enabled?'Render in the cloud. You can close this page after submission.':'Cloud export has not been activated yet. Local export is still available.'};
  const id=projectId(data.projectId),projectRef=db.collection('creatorProjects').doc(id),project=await projectRef.get();
  if(!project.exists||project.data().ownerUid!==uid)throw new HttpsError('permission-denied','Only the project owner can render this video.');
  if(data.action==='latest'){
   // A direct pointer avoids a new composite index and restores on another device.
   const pointer=await account.collection('renderProjects').doc(id).get();
   if(!pointer.exists)return{job:null};
   return{job:await expireStalled(db,jobs.doc(jobId(pointer.data().jobId)),now())};
  }
  if(['status','cancel','download'].includes(data.action)){
   const ref=jobs.doc(jobId(data.jobId)),saved=await ref.get();
   if(!saved.exists||saved.data().projectId!==id)throw Error('Render job does not belong to this project.');
   if(data.action==='status')return{job:await expireStalled(db,ref,now())};
   if(data.action==='download'){
    const job=saved.data();if(job.status!=='completed'||!job.output?.path)throw Error('The video is not ready yet.');
    const [url]=await bucket.file(job.output.path).getSignedUrl({action:'read',expires:now()+15*60*1000,responseDisposition:'attachment; filename="creator-video.mp4"'});return{url,expiresAt:now()+15*60*1000};
   }
   await db.runTransaction(async tx=>{const current=await tx.get(ref);if(ACTIVE.includes(current.data().status))tx.update(ref,{status:'cancelled',updatedAt:now()});});
   return{job:publicJob((await ref.get()).data())};
  }
  if(data.action!=='submit')throw Error('Unknown cloud render action.');
  if(!enabled)throw new HttpsError('failed-precondition','Cloud export has not been activated yet.');
  if(!Number.isSafeInteger(data.revision)||data.revision<1)throw Error('Save the video to your account before rendering.');
  const clock=now(),day=new Date(clock).toISOString().slice(0,10),key='render-'+createHash('sha256').update(uid+'\0'+id+'\0'+data.revision).digest('hex').slice(0,40),ref=jobs.doc(key),control=account.collection('renderControl').doc('quota');
  const result=await db.runTransaction(async tx=>{
   const [latest,existing,quota,currentProject]=await Promise.all([tx.get(account.collection('drafts').doc(id)),tx.get(ref),tx.get(control),tx.get(projectRef)]);
   if(!currentProject.exists||currentProject.data().ownerUid!==uid)throw new HttpsError('permission-denied','Project ownership changed.');
   if(!latest.exists||latest.data().revision!==data.revision)throw new HttpsError('aborted','This video changed. Sync or save again before rendering.');
   const old=existing.data();if(old&&(old.status==='completed'||(['queued','rendering'].includes(old.status)&&clock-old.updatedAt<35*60*1000)))return{job:publicJob(old),dispatch:false};
   if(old?.status==='dispatching'&&clock-old.updatedAt<120000)return{job:publicJob(old),dispatch:false};
   const q=quota.data()||{};
   if(q.activeId&&q.activeId!==key){const active=await tx.get(jobs.doc(q.activeId));if(active.exists&&ACTIVE.includes(active.data().status)&&clock-active.data().updatedAt<35*60*1000)throw new HttpsError('resource-exhausted','One video is already rendering. Wait for it or cancel it.');}
   const count=q.day===day?q.count:0;if(count>=20)throw new HttpsError('resource-exhausted','Daily cloud render limit reached (20).');
   const snapshot=validateSnapshot(latest.data(),currentProject.data()),job={id:key,dispatchId:randomUUID(),ownerUid:uid,projectId:id,revision:data.revision,status:'dispatching',progress:0,error:'',createdAt:clock,updatedAt:clock,...snapshot};
   tx.set(ref,job);tx.set(control,{day,count:count+1,activeId:key});tx.set(account.collection('renderProjects').doc(id),{jobId:key});return{job:publicJob(job),dispatch:true};
  });
  if(result.dispatch){
   const attempt=(await ref.get()).data().dispatchId;
   try{await enqueue({uid,jobId:key,dispatchId:attempt});await db.runTransaction(async tx=>{const current=await tx.get(ref);if(current.data()?.status==='dispatching'&&current.data().dispatchId===attempt)tx.update(ref,{status:'queued',updatedAt:now()});});}
   catch(error){await db.runTransaction(async tx=>{const current=await tx.get(ref);if(current.data()?.status==='dispatching'&&current.data().dispatchId===attempt)tx.update(ref,{status:'failed',error:'The render could not be queued. Try again.',updatedAt:now()});});throw Error('The render could not be queued. Try again.');}
  }
  return {job:publicJob((await ref.get()).data())};
 }catch(error){if(error instanceof HttpsError)throw error;throw new HttpsError('failed-precondition',error.message||'Cloud export failed.');}
}
module.exports={handleRender,validateSnapshot,publicJob,jobId,ACTIVE};
