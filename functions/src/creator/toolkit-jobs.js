const {createHash}=require('node:crypto');
const contract=require('./toolkit-contract.json');
const jobPattern=/^tk_[a-f0-9]{64}$/;
function recipe(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['operation','source','inputPath','idempotencyKey','publicInputs'].includes(k)))throw Error('Unsupported toolkit fields.');
 if(raw.publicInputs!==true)throw Error('This workflow is public. Supply only public or synthetic inputs and set publicInputs=true.');
 if(!contract.operations.includes(raw.operation))throw Error('Unsupported toolkit operation.');
 if(typeof raw.idempotencyKey!=='string'||!/^[A-Za-z0-9_-]{8,100}$/.test(raw.idempotencyKey))throw Error('Use a stable idempotencyKey of 8–100 letters, numbers, underscores or hyphens.');
 const result={operation:raw.operation};
 if(raw.source!==undefined){if(raw.operation!=='model'||typeof raw.source!=='string'||!raw.source.trim()||Buffer.byteLength(raw.source)>contract.maxSourceBytes||/\bload\s*\(/i.test(raw.source))throw Error('Use self-contained model source up to 8,000 UTF-8 bytes.');result.source=raw.source;}
 if(raw.inputPath!==undefined){if(typeof raw.inputPath!=='string'||raw.inputPath.length>240||!raw.inputPath||raw.inputPath.split('/').some(p=>!p||p.startsWith('.'))||/[\\\x00-\x1f\x7f:]/.test(raw.inputPath))throw Error('Use a non-hidden repository-relative public input path.');result.inputPath=raw.inputPath;}
 if(result.source&&result.inputPath)throw Error('Choose source or inputPath, not both.');
 if(!['model','demo'].includes(raw.operation)&&!result.inputPath)throw Error('This operation needs an inputPath.');
 if(raw.operation==='demo'&&(result.source||result.inputPath))throw Error('The demo uses synthetic inputs only.');
 return result;
}
function createToolkitApi({db,github,enabled=false,allowedUid='',now=Date.now}){
 function authorize(identity,write=false){
  if(!identity?.uid)throw Error('Connect your Invincible account first.');
  if(!identity.scope?.includes('creator.read')||(write&&!['creator.compile','creator.write'].every(s=>identity.scope.includes(s))))throw Error('The connection does not have the required Creator scope.');
  if(!allowedUid||identity.uid!==allowedUid)throw Error('Toolkit execution is not enabled for this account.');
 }
 const account=uid=>db.collection('_creatorMedia').doc(uid),jobs=uid=>account(uid).collection('toolkitJobs');
 const publicJob=job=>({jobId:job.jobId,operation:job.operation,status:now()>=job.expiresAtMs?'expired':job.status,runId:job.runId||null,createdAtMs:job.createdAtMs,expiresAtMs:job.expiresAtMs,...(job.runUrl?{runUrl:job.runUrl}:{}),...(job.error?{error:job.error}:{}),...(job.conclusion?{conclusion:job.conclusion}:{})});
 async function owned(identity,jobId){
  authorize(identity);
  if(!jobPattern.test(jobId))throw Error('Invalid toolkit job ID.');
  const ref=jobs(identity.uid).doc(jobId),snap=await ref.get();
  if(!snap.exists||snap.data().ownerUid!==identity.uid)throw Error('Toolkit job was not found.');
  const job=snap.data();if(now()>=job.expiresAtMs)return{ref,job:{...job,status:'expired',error:'Toolkit results have expired. No automatic regeneration was made.'}};
  return{ref,job};
 }
 async function status(identity,jobId){
  const {ref,job}=await owned(identity,jobId);
  if(['completed','failed','expired'].includes(job.status))return publicJob(job);
  if(!enabled||!github)return{...publicJob(job),warning:'Toolkit connection is disabled; existing work was not resubmitted.'};
  const remote=await github.status(jobId,job.runId,job.createdAtMs);
  if(!remote)return{...publicJob(job),warning:'No matching run is visible yet. Keep this job ID; do not submit a new key after an uncertain response.'};
  const updates={...remote,error:'',updatedAtMs:now()};
  return db.runTransaction(async tx=>{const latest=(await tx.get(ref)).data();if(['completed','failed'].includes(latest.status))return publicJob(latest);tx.update(ref,updates);return publicJob({...latest,...updates});});
 }
 return{
  capabilities(identity){
   if(!identity?.scope?.includes('creator.read'))throw Error('Connect with creator.read first.');
   return{available:Boolean(enabled&&github&&allowedUid&&identity.uid===allowedUid),configurationOnly:true,execution:'Existing GitHub Actions workflow; public inputs only',...contract,privateInputsSupported:false,requiresLaptop:false,storesOutputInFirebase:false,credentialsRequired:'Server-side GitHub Actions write permission and existing MCP deployment'};
  },
  async submit(identity,raw){
   authorize(identity,true);const request=recipe(raw);
   if(!enabled||!github)throw Error('Toolkit API is prepared but not activated. Complete the laptop activation guide; no job was submitted.');
   const clock=now(),day=new Date(clock).toISOString().slice(0,10),jobId='tk_'+createHash('sha256').update(identity.uid+'\0'+raw.idempotencyKey).digest('hex'),requestHash=createHash('sha256').update(JSON.stringify(request)).digest('hex');
   const ref=jobs(identity.uid).doc(jobId),control=account(identity.uid).collection('toolkitControl').doc('quota');
   const saved=await db.runTransaction(async tx=>{
    const [existing,quota]=await Promise.all([tx.get(ref),tx.get(control)]);
    if(existing.exists){if(existing.data().requestHash!==requestHash)throw Error('This idempotencyKey belongs to different inputs.');return{job:existing.data(),dispatch:false};}
    const q=quota.data()||{},count=q.day===day?q.count:0;
    if(count>=contract.maxJobsPerDay)throw Error('Daily toolkit job limit reached.');
    if(q.activeId){const active=await tx.get(jobs(identity.uid).doc(q.activeId));if(active.exists&&['dispatching','dispatch-unknown','queued','running'].includes(active.data().status)&&clock-active.data().createdAtMs<15*60*1000)throw Error('A toolkit job is already active. Check its status before submitting another.');}
    const job={jobId,ownerUid:identity.uid,requestHash,operation:request.operation,status:'dispatching',createdAtMs:clock,updatedAtMs:clock,expiresAtMs:clock+contract.jobLifetimeMs,expiresAt:new Date(clock+7*contract.jobLifetimeMs)};
    // Store only a request hash, never model source, input contents or signed URLs.
    tx.set(ref,job);tx.set(control,{day,count:count+1,activeId:jobId});return{job,dispatch:true};
   });
   if(!saved.dispatch)return{...publicJob(saved.job),deduplicated:true};
   try{
    const runId=await github.dispatch(jobId,request),updates={status:'queued',updatedAtMs:now(),...(runId?{runId}:{})};
    await ref.update(updates);return{...publicJob({...saved.job,...updates}),deduplicated:false};
   }catch{
    // A timeout may mean GitHub accepted the job. Never dispatch the same key again.
    const updates={status:'dispatch-unknown',error:'GitHub did not confirm submission. Check this same job; do not resubmit with a new key.',updatedAtMs:now()};
    await ref.update(updates);return publicJob({...saved.job,...updates});
   }
  },
  status,
  async download(identity,jobId){
   const current=await status(identity,jobId);
   if(current.status!=='completed'||!current.runId||!enabled||!github)throw Error('Toolkit output is not available. Check the existing job; no regeneration was made.');
   return{jobId,...await github.download(jobId,current.runId)};
  }
 };
}
module.exports={createToolkitApi,recipe,jobPattern};
