const test=require('node:test'),assert=require('node:assert/strict');
const {createCloudRenderApi}=require('../src/creator/cloud-render-api');
const {createServer}=require('../src/creator/plugin-cloud');
const reader={uid:'alice',scope:['creator.read']},writer={uid:'alice',scope:['creator.read','creator.compile','creator.write']};
test('cloud bridge takes account identity from OAuth, rejects raw manifests and enforces write scopes',async()=>{
 const calls=[],api=createCloudRenderApi({enabled:true,handle:async r=>{calls.push(r);return{job:{id:'job',status:'queued'}};}});
 await assert.rejects(()=>api.execute(null,{action:'status'}),/Connect/);
 await assert.rejects(()=>api.execute(reader,{action:'submit',projectId:'video',revision:3}),/creator.write/);
 await assert.rejects(()=>api.execute(reader,{action:'cancel'}),/creator.write/);
 await assert.rejects(()=>api.execute(writer,{action:'submit',uid:'bob',manifest:{}}),/Unsupported/);
 await api.execute(writer,{action:'submit',projectId:'video',revision:3});assert.equal(calls[0].auth.uid,'alice');assert.deepEqual(calls[0].data,{action:'submit',projectId:'video',revision:3});
});
test('capabilities clearly distinguish self-hosted configuration from a verified worker',async()=>{
 const api=createCloudRenderApi({handle:async()=>({available:false})});const result=await api.execute(reader,{action:'capabilities'});
 assert.equal(result.available,false);assert.equal(result.configurationOnly,true);assert.equal(result.requiresHeyGenAccount,false);assert.equal(result.arbitraryHtmlSupported,false);
});
test('all six cloud MCP controls advertise scopes and reject anonymous use',async()=>{
 const server=createServer(null);
 const names=['get_creator_cloud_render_capabilities','request_creator_cloud_render','get_creator_latest_cloud_render','get_creator_cloud_render_status','cancel_creator_cloud_render','get_creator_cloud_render_download'];
 for(const name of names){const tool=server._registeredTools[name];assert.ok(tool,name);const write=['request_creator_cloud_render','cancel_creator_cloud_render'].includes(name);assert.deepEqual(tool._meta.securitySchemes,[{type:'oauth2',scopes:write?writer.scope:reader.scope}]);assert.equal((await tool.handler({})).isError,true);}
});
test('MCP render tools forward a saved revision and keep reads separate from cancellation',async()=>{
 const calls=[],server=createServer(writer,{renderApi:()=>({execute:async(identity,data)=>{calls.push({identity,data});return{job:{status:'queued'}};}})});
 await server._registeredTools.request_creator_cloud_render.handler({projectId:'video',expectedRevision:7});assert.deepEqual(calls[0].data,{projectId:'video',revision:7,action:'submit'});
 const bad=await server._registeredTools.request_creator_cloud_render.handler({projectId:'video',expectedRevision:7,manifest:{}});assert.equal(bad.isError,true);assert.equal(calls.length,1);
 const jobId='render-'+'a'.repeat(40);
 for(const [name,action]of [['get_creator_latest_cloud_render','latest'],['get_creator_cloud_render_status','status'],['cancel_creator_cloud_render','cancel'],['get_creator_cloud_render_download','download']]){await server._registeredTools[name].handler({projectId:'video',...(action==='latest'?{}:{jobId})});assert.equal(calls.at(-1).data.action,action);assert.equal(calls.at(-1).identity.uid,'alice');}
});
