const {handleRender}=require('./cloud-render-service');
const ACTIONS=new Set(['capabilities','submit','latest','status','cancel','download']);
function createCloudRenderApi({db,bucket,enqueue,enabled=false,now,handle=handleRender}){
 return {async execute(identity,input){
  if(!identity?.uid)throw Error('Connect your Invincible account first.');
  const scopes=identity.scope||[];
  if(!scopes.includes('creator.read'))throw Error('The connection needs creator.read.');
  if(!input||!ACTIONS.has(input.action))throw Error('Unknown cloud render action.');
  const write=['submit','cancel'].includes(input.action);
  if(write&&(!scopes.includes('creator.write')||!scopes.includes('creator.compile')))throw Error('The connection needs creator.compile and creator.write for render submission or cancellation.');
  if(Object.keys(input).some(k=>!['action','projectId','jobId','revision'].includes(k)))throw Error('Unsupported render fields. Use the saved project revision, not a supplied manifest or account ID.');
  const result=await handle({auth:{uid:identity.uid},data:input},{db,bucket,enqueue,enabled,now});
  return input.action==='capabilities'?{...result,configurationOnly:true,requiresHeyGenAccount:false,arbitraryHtmlSupported:false}:result;
 }};
}
module.exports={createCloudRenderApi};
