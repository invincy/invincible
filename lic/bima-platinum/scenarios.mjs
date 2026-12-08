// Agent setup happens before playback; Present and Share use the same locked profile.
const model=globalThis.BimaPlatinumBenefits,sharing=globalThis.BimaSharing;
const params=new URLSearchParams(location.search);
if(params.get('view')==='shared'){
 const target=new URL('index.html',location.href);
 for(const [key,value] of params)if(['view','scenario','age','ppt','term','bsa','mode','channel','existing'].includes(key))target.searchParams.append(key,value);
 location.replace(target.href);
}else{
let scenario=params.get('scenario')==='anniversary'?'anniversary':'business',result=null,shareTools;
const present=document.getElementById('startPresentation');
function update(){
 const valid=Boolean(result);
 present.setAttribute('aria-disabled',String(!valid));
 if(valid){
  const setup=new URL(location.href);setup.search='';setup.hash='';
  for(const key of ['age','ppt','term','bsa','mode','channel','existing'])setup.searchParams.set(key,String(result[key]));
  setup.searchParams.set('scenario',scenario);
  history.replaceState(null,'',setup.href);
  present.href=sharing.url(result);
  const calculator=new URL('calculator.html',setup);calculator.search=setup.search;
  document.getElementById('scenarioCalculator').href=calculator.href;
 }else present.removeAttribute('href');
 for(const name of ['business','anniversary'])document.getElementById(name+'Scenario').setAttribute('aria-pressed',String(name===scenario));
 shareTools?.update();
}
for(const name of ['business','anniversary'])document.getElementById(name+'Scenario').addEventListener('click',()=>{scenario=name;update();});
present.addEventListener('click',event=>{if(!result)event.preventDefault();});
shareTools=sharing.mount(document.getElementById('scenarioShareTools'),()=>result);
window.mountBimaProfile(document.getElementById('policyExampleSelection'),value=>{result=value;update();});

}
