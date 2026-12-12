// Only this existing workflow/repository can receive dispatches. Never forward
// caller URLs, credentials or redirects through the authenticated API request.
const REPOSITORY='invincy/invincible',WORKFLOW='agent-toolkit.yml',REF='master';
const BASE=`https://api.github.com/repos/${REPOSITORY}`;
function positiveId(value){if(!Number.isSafeInteger(value)||value<1)throw Error('Invalid GitHub identifier.');return value;}
function createToolkitGithub({token,fetchImpl=fetch}){
 if(typeof token!=='string'||!token.trim())throw Error('The server-side toolkit credential is unavailable.');
 async function request(route,{method='GET',body,redirect='error'}={}){
  const response=await fetchImpl(BASE+route,{method,redirect,signal:AbortSignal.timeout(15000),headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${token}`,'X-GitHub-Api-Version':'2026-03-10',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(!response.ok&&!(redirect==='manual'&&response.status===302))throw Error(`GitHub toolkit request failed (${response.status}); inspect the existing job before retrying.`);
  return response;
 }
 function checkRun(run,jobId){
  if(run.display_title!==`Toolkit ${jobId}`||run.event!=='workflow_dispatch'||run.head_branch!==REF||run.path!==`.github/workflows/${WORKFLOW}`||run.repository?.full_name!==REPOSITORY)throw Error('GitHub run does not match this toolkit job.');
  positiveId(run.id);return{runId:run.id,status:run.status==='completed'?(run.conclusion==='success'?'completed':'failed'):run.status==='in_progress'?'running':'queued',conclusion:run.conclusion||null,runUrl:`https://github.com/${REPOSITORY}/actions/runs/${run.id}`,attempt:positiveId(run.run_attempt)};
 }
 return{
  async dispatch(jobId,recipe){
   const response=await request(`/actions/workflows/${WORKFLOW}/dispatches`,{method:'POST',body:{ref:REF,return_run_details:true,inputs:{operation:recipe.operation,input_path:recipe.inputPath||'',model_source:recipe.source||'',request_id:jobId}}});
   if(response.status===204)return null; // Older response: recover by exact title.
   return positiveId((await response.json()).workflow_run_id);
  },
  async status(jobId,runId,createdAtMs){
   if(runId)return checkRun(await(await request(`/actions/runs/${positiveId(runId)}`)).json(),jobId);
   const since=encodeURIComponent('>='+new Date(createdAtMs-60000).toISOString());
   const data=await(await request(`/actions/workflows/${WORKFLOW}/runs?event=workflow_dispatch&branch=${REF}&created=${since}&per_page=100`)).json();
   const matches=(data.workflow_runs||[]).filter(run=>run.display_title===`Toolkit ${jobId}`);
   if(matches.length>1)throw Error('Multiple matching runs found; inspect them before continuing.');
   return matches.length?checkRun(matches[0],jobId):null;
  },
  async download(jobId,runId){
   const current=checkRun(await(await request(`/actions/runs/${positiveId(runId)}`)).json(),jobId);
   if(current.status!=='completed')throw Error('Toolkit output is not ready.');
   const artifacts=await(await request(`/actions/runs/${runId}/artifacts?per_page=100`)).json();
   const artifact=artifacts.artifacts?.find(item=>item.name===`agent-toolkit-${runId}-${current.attempt}`&&!item.expired);
   if(!artifact)throw Error('Toolkit artifact is unavailable or expired; it was not regenerated.');
   const response=await request(`/actions/artifacts/${positiveId(artifact.id)}/zip`,{redirect:'manual'});
   if(response.status!==302)throw Error('GitHub did not issue an artifact download link.');
   const url=new URL(response.headers.get('location'));
   if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid artifact download link.');
   // Return the short-lived signed URL; do not follow it with our GitHub token.
   return{downloadUrl:url.href,filename:'invincible-toolkit.zip',bytes:artifact.size_in_bytes,digest:artifact.digest||null,expiresAt:artifact.expires_at,linkLifetimeSeconds:60,runUrl:current.runUrl};
  }
 };
}
module.exports={createToolkitGithub,REPOSITORY,WORKFLOW,REF};
