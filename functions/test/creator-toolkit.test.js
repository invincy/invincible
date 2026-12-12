const test=require('node:test'),assert=require('node:assert/strict');
const {createToolkitApi,recipe}=require('../src/creator/toolkit-jobs');
const {createToolkitGithub}=require('../src/creator/toolkit-github');
function fixture(){
 const records=new Map();let serial=Promise.resolve(),clock=Date.now(),dispatches=0,failDispatch=false,remote=null;
 function ref(path){return{path,doc:id=>ref(path+'/'+id),collection:id=>ref(path+'/'+id),get:async()=>({exists:records.has(path),data:()=>structuredClone(records.get(path))}),update:async patch=>records.set(path,{...records.get(path),...structuredClone(patch)})};}
 const db={collection:name=>ref(name),runTransaction:fn=>{const result=serial.then(()=>fn({get:r=>r.get(),set:(r,data)=>records.set(r.path,structuredClone(data)),update:(r,data)=>r.update(data)}));serial=result.catch(()=>{});return result;}};
 const github={dispatch:async()=>{dispatches++;if(failDispatch)throw Error('uncertain network');return 123;},status:async()=>remote,download:async()=>({downloadUrl:'https://signed.test/archive',bytes:100})};
 const identity={uid:'owner',scope:['creator.read','creator.compile','creator.write']},input={operation:'model',source:'units("mm")\npart=box(20,10,4)',publicInputs:true,idempotencyKey:'plate-v1-key'};
 const api=createToolkitApi({db,github,enabled:true,allowedUid:'owner',now:()=>clock});
 return{api,db,github,records,identity,input,get dispatches(){return dispatches;},fail:()=>{failDispatch=true;},remote:value=>{remote=value;},advance:ms=>{clock+=ms;}};
}
test('toolkit is disabled until configured and never accepts private or arbitrary command fields',async()=>{
 const f=fixture(),api=createToolkitApi({db:f.db,allowedUid:'owner'});
 assert.equal(api.capabilities(f.identity).available,false);
 await assert.rejects(api.submit(f.identity,f.input),/not activated/);assert.equal(f.records.size,0);
 for(const change of [{publicInputs:false},{operation:'shell'},{source:'load("private.glb")'},{source:'અ'.repeat(2667)},{inputPath:'../secret'},{inputPath:'/etc/passwd'},{inputPath:'dir\\secret'},{inputPath:'.git/config'},{command:'echo no'}])assert.throws(()=>recipe({...f.input,...change}));
 assert.throws(()=>recipe({operation:'demo',source:'anything',publicInputs:true,idempotencyKey:'demo-key'}));
});
test('concurrent retries dispatch once, bind exact recipe and store no source or asset copies',async()=>{
 const f=fixture(),jobs=await Promise.all(Array.from({length:8},()=>f.api.submit(f.identity,f.input)));
 assert.equal(f.dispatches,1);assert.equal(new Set(jobs.map(j=>j.jobId)).size,1);assert.equal(jobs.filter(j=>j.deduplicated===false).length,1);
 await assert.rejects(f.api.submit(f.identity,{...f.input,source:'part=box(2,2,2)'}),/different inputs/);
 const saved=[...f.records.values()].find(v=>v.jobId);assert.equal(saved.source,undefined);assert.equal(saved.request,undefined);assert.ok(saved.expiresAt instanceof Date);assert.equal(JSON.stringify(saved).includes('part=box'),false);
});
test('account ownership and OAuth scopes protect submission, job reads and download',async()=>{
 const f=fixture(),{jobId}=await f.api.submit(f.identity,f.input);
 for(const identity of [null,{...f.identity,uid:'other'},{...f.identity,scope:['creator.read']}])await assert.rejects(f.api.submit(identity,f.input));
 await assert.rejects(f.api.status({...f.identity,uid:'other'},jobId));await assert.rejects(f.api.download({...f.identity,uid:'other'},jobId));
 await assert.rejects(f.api.status(f.identity,'../bad'));
});
test('uncertain dispatch is recovered by the same job without ever redispatching',async()=>{
 const f=fixture();f.fail();const job=await f.api.submit(f.identity,f.input);assert.equal(job.status,'dispatch-unknown');
 await f.api.submit(f.identity,f.input);assert.equal(f.dispatches,1);
 f.remote({runId:321,status:'completed',runUrl:'https://github.com/invincy/invincible/actions/runs/321',conclusion:'success',attempt:1});
 const complete=await f.api.status(f.identity,job.jobId);assert.equal(complete.status,'completed');assert.equal(complete.error,undefined);
 assert.ok((await f.api.download(f.identity,job.jobId)).downloadUrl);assert.equal(f.dispatches,1);
});
test('one active job, daily quota and expiry bound cloud work; downloads never regenerate',async()=>{
 const f=fixture();let job=await f.api.submit(f.identity,f.input);
 await assert.rejects(f.api.submit(f.identity,{...f.input,idempotencyKey:'other-key'}),/already active/);
 await assert.rejects(f.api.download(f.identity,job.jobId),/not available/);
 f.remote({runId:123,status:'completed',conclusion:'success',attempt:1});
 for(let i=1;i<20;i++){await f.api.status(f.identity,job.jobId);job=await f.api.submit(f.identity,{...f.input,idempotencyKey:'quota-key-'+i});}
 await f.api.status(f.identity,job.jobId);await assert.rejects(f.api.submit(f.identity,{...f.input,idempotencyKey:'quota-key-20'}),/Daily/);
 f.advance(86400001);assert.equal((await f.api.status(f.identity,job.jobId)).status,'expired');assert.equal((await f.api.submit(f.identity,{...f.input,idempotencyKey:'quota-key-19'})).status,'expired');await assert.rejects(f.api.download(f.identity,job.jobId),/not available/);assert.equal(f.dispatches,20);
});
function mockGithub(responses){
 const calls=[],fetchImpl=async(url,options)=>{calls.push({url,options});const next=responses.shift();if(next instanceof Error)throw next;assert.ok(next,'Unexpected network call');return new Response(next.body===undefined?null:JSON.stringify(next.body),{status:next.status||200,headers:next.headers});};
 return{calls,api:createToolkitGithub({token:'test-server-secret',fetchImpl})};
}
const jobId='tk_'+'a'.repeat(64);
const run={id:123,display_title:'Toolkit '+jobId,event:'workflow_dispatch',head_branch:'master',path:'.github/workflows/agent-toolkit.yml',repository:{full_name:'invincy/invincible'},run_attempt:1,status:'completed',conclusion:'success'};
test('GitHub adapter dispatches only the canonical workflow, requests its run ID, never retries errors',async()=>{
 const f=mockGithub([{body:{workflow_run_id:123}}]);assert.equal(await f.api.dispatch(jobId,{operation:'model',source:'part=box(1,1,1)'}),123);
 const {url,options}=f.calls[0],body=JSON.parse(options.body);assert.equal(url,'https://api.github.com/repos/invincy/invincible/actions/workflows/agent-toolkit.yml/dispatches');assert.equal(body.return_run_details,true);assert.equal(body.ref,'master');assert.equal(body.inputs.request_id,jobId);assert.equal(options.redirect,'error');
 const bad=mockGithub([{status:403,body:{message:'secret must not leak'}}]);await assert.rejects(bad.api.dispatch(jobId,{operation:'demo'}),/403/);assert.equal(bad.calls.length,1);
});
test('GitHub run recovery requires exact title, workflow, branch and repository',async()=>{
 const f=mockGithub([{body:{workflow_runs:[{...run,display_title:'unrelated'},run]}}]);assert.equal((await f.api.status(jobId,null,Date.now())).status,'completed');
 for(const change of [{head_branch:'other'},{path:'.github/workflows/pages.yml'},{event:'push'},{repository:{full_name:'other/repo'}}]){const bad=mockGithub([{body:{...run,...change}}]);await assert.rejects(bad.api.status(jobId,123,Date.now()),/does not match/);}
});
test('artifact renewal returns a bounded signed redirect without sending GitHub credentials to storage',async()=>{
 const artifacts={artifacts:[{id:22,name:'agent-toolkit-123-1',expired:false,size_in_bytes:100,expires_at:'2026-12-14T00:00:00Z',digest:'sha256:abc'}]};
 const f=mockGithub([{body:run},{body:artifacts},{status:302,headers:{location:'https://storage.test/private-zip?signature=abc'}}]);
 const result=await f.api.download(jobId,123);assert.equal(result.linkLifetimeSeconds,60);assert.equal(result.bytes,100);assert.equal(f.calls.length,3);assert.equal(f.calls[2].options.redirect,'manual');assert.ok(f.calls.every(c=>c.url.startsWith('https://api.github.com/')));
 const bad=mockGithub([{body:run},{body:{artifacts:[]}}]);await assert.rejects(bad.api.download(jobId,123),/expired/);
});
test('MCP advertises bounded toolkit tools on the existing server and preserves scope checks',async()=>{
 const plugin=require('../src/creator/plugin-cloud'),f=fixture(),server=plugin.createServer(f.identity,{toolkit:()=>f.api});
 const tools=server._registeredTools;
 for(const name of ['get_creator_toolkit_capabilities','get_creator_toolkit_job','get_creator_toolkit_download'])assert.deepEqual(tools[name]._meta.securitySchemes,[{type:'oauth2',scopes:['creator.read']}]);
 assert.deepEqual(tools.request_creator_toolkit_job._meta.securitySchemes,[{type:'oauth2',scopes:['creator.read','creator.compile','creator.write']}]);
 const created=await tools.request_creator_toolkit_job.handler(f.input);assert.equal(created.isError,undefined);assert.equal(f.dispatches,1);
 const rejected=await tools.request_creator_toolkit_job.handler({...f.input,uid:'other'});assert.equal(rejected.isError,true);
 const anonymous=plugin.createServer(null);assert.equal((await anonymous._registeredTools.get_creator_toolkit_capabilities.handler({})).isError,true);
});
