import {createServer} from 'node:http';
import {createHash,randomUUID} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {getStorage} from 'firebase-admin/storage';
import {renderVideo} from './render.mjs';
initializeApp();const db=getFirestore(),bucket=getStorage().bucket(process.env.CREATOR_MEDIA_BUCKET),busy={value:false};
const ACTIVE=['dispatching','queued','rendering'];
export async function executeJob({uid,jobId,dispatchId}){
 if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||!/^render-[a-f0-9]{40}$/.test(jobId))throw Error('Invalid job.');
 const ref=db.collection('_creatorMedia').doc(uid).collection('renders').doc(jobId),lease=randomUUID(),clock=Date.now();
 const job=await db.runTransaction(async tx=>{
  const snap=await tx.get(ref);if(!snap.exists||!ACTIVE.includes(snap.data().status)||!dispatchId||snap.data().dispatchId!==dispatchId)return null;const value=snap.data();
  if(value.ownerUid!==uid)throw Error('Invalid owner.');
  if(value.status==='rendering'&&clock-value.updatedAt<30*60*1000)return null;
  tx.update(ref,{status:'rendering',lease,updatedAt:clock,progress:0});return value;
 });
 if(!job)return;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(Error('Render exceeded its time limit.')),27*60*1000);let result;
 async function update(values){return db.runTransaction(async tx=>{const current=await tx.get(ref);if(current.data()?.lease!==lease||current.data()?.status!=='rendering')throw Error('Render cancelled or superseded.');tx.update(ref,{...values,updatedAt:Date.now()});});}
 try{
  const project=await db.collection('creatorProjects').doc(job.projectId).get();if(project.data()?.ownerUid!==uid)throw Error('Project access changed.');
  let totalBytes=0;
  result=await renderVideo(job,{signal:controller.signal,onProgress:progress=>update({progress}),loadMedia:async id=>{
   const metadata=await db.collection('_creatorMedia').doc(uid).collection('assets').doc(id).get();if(!metadata.exists)throw Error('Missing private media.');
   if(totalBytes+metadata.data().size>300*1024*1024)throw Error('Cloud export supports at most 300 MB of source media.');
   const [bytes]=await bucket.file('creatorMedia/'+uid+'/originals/'+id).download();totalBytes+=bytes.length;
   if(bytes.length!==metadata.data().size||'cloud-'+createHash('sha256').update(bytes).digest('hex')!==id)throw Error('Private media integrity check failed.');
   return{bytes,mimeType:metadata.data().mimeType};
  }});
  const outputPath='creatorMedia/'+uid+'/renders/'+jobId+'/'+lease+'/video.mp4',file=bucket.file(outputPath);
  await update({progress:.99});
  await new Promise((resolve,reject)=>createReadStream(result.path).pipe(file.createWriteStream({resumable:false,metadata:{contentType:'video/mp4',cacheControl:'private, max-age=0'}})).on('finish',resolve).on('error',reject));
  try{await update({status:'completed',progress:1,output:{path:outputPath,bytes:result.bytes,width:result.info.width,height:result.info.height,duration:result.info.duration}});}catch(error){await file.delete({ignoreNotFound:true});throw error;}
 }catch(error){await db.runTransaction(async tx=>{const current=await tx.get(ref);if(current.data()?.lease===lease&&current.data()?.status==='rendering')tx.update(ref,{status:'failed',error:String(error.message||'Render failed.').replace(/https?:\/\/\S+/g,'[resource]').slice(0,400),updatedAt:Date.now()});});}
 finally{clearTimeout(timeout);await result?.cleanup();}
}
// Production MUST retain Cloud Run IAM authentication; this is a Cloud Tasks target, not a public API.
createServer(async(req,res)=>{
 if(req.url==='/health'&&req.method==='GET'){res.end('ok');return;}
 if(req.url!=='/render'||req.method!=='POST'){res.statusCode=404;res.end();return;}
 if(busy.value){res.statusCode=429;res.end('busy');return;}
 busy.value=true;
 try{let body='';for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error('Request too large.');}await executeJob(JSON.parse(body));res.end('ok');}
 catch{res.statusCode=400;res.end('Invalid render job');}finally{busy.value=false;}
}).listen(Number(process.env.PORT)||8080,'0.0.0.0');
