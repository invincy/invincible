// Choose the presentation first; details are prepared before Present or Share.
const sharing=globalThis.BimaSharing;
const params=new URLSearchParams(location.search);
if(params.get('view')==='shared'){
 const target=new URL('index.html',location.href);
 for(const [key,value] of params)if(['view','scenario','age','ppt','term','bsa','mode','channel','existing'].includes(key))target.searchParams.append(key,value);
 location.replace(target.href);
}else{
 const names={business:'Business & Stability',anniversary:'An Anniversary Promise'};
 let scenario=null,result=null,shareTools,profileMounted=false;
 const choice=document.getElementById('scenarioChoice'),setup=document.getElementById('scenarioSetup'),present=document.getElementById('startPresentation'),back=document.getElementById('scenarioBack');
 function update(){
  const valid=Boolean(result&&scenario);present.setAttribute('aria-disabled',String(!valid));
  if(valid){
   const url=new URL(location.href);url.search='';url.hash='';
   for(const key of ['age','ppt','term','bsa','mode','channel','existing'])url.searchParams.set(key,String(result[key]));
   url.searchParams.set('scenario',scenario);history.replaceState(history.state,'',url.href);
   present.href=sharing.url(result);
   const calculator=new URL('calculator.html',url);calculator.search=url.search;document.getElementById('scenarioCalculator').href=calculator.href;
  }else present.removeAttribute('href');
  for(const name of Object.keys(names))document.getElementById(name+'Scenario').setAttribute('aria-pressed',String(name===scenario));
  shareTools?.update();
 }
 function showChoice(focus=false){
  const previous=scenario;scenario=null;choice.hidden=false;setup.hidden=true;
  document.getElementById('scenarioTitle').textContent='Choose your presentation.';
  back.href='../agent/';back.setAttribute('aria-label','Back to LIC plans');
  update();if(focus)document.getElementById((previous||'business')+'Scenario').focus();
 }
 function showSetup(name,{push=false,focus=false}={}){
  scenario=name;
  if(push){const url=new URL(location.href);url.searchParams.set('scenario',name);history.pushState({bimaSetup:true},'',url.href);}
  choice.hidden=true;setup.hidden=false;document.getElementById('scenarioTitle').textContent='Plan details';document.getElementById('setupHeading').textContent=names[name];
  back.href='presentations.html';back.setAttribute('aria-label','Choose presentation');
  if(!profileMounted){
   profileMounted=true;
   shareTools=sharing.mount(document.getElementById('scenarioShareTools'),()=>scenario?result:null);
   window.mountBimaProfile(document.getElementById('policyExampleSelection'),value=>{result=value;update();});
  }else update();
  if(focus)document.getElementById('setupHeading').focus();
 }
 function chooseAgain(){
  if(history.state?.bimaSetup){history.back();return;}
  const url=new URL(location.href);url.searchParams.delete('scenario');history.replaceState(null,'',url.href);showChoice(true);
 }
 for(const name of Object.keys(names))document.getElementById(name+'Scenario').addEventListener('click',()=>showSetup(name,{push:true,focus:true}));
 document.getElementById('changeScenario').addEventListener('click',chooseAgain);
 back.addEventListener('click',event=>{if(!setup.hidden){event.preventDefault();chooseAgain();}});
 present.addEventListener('click',event=>{if(!result||!scenario)event.preventDefault();});
 window.addEventListener('popstate',()=>{const name=new URLSearchParams(location.search).get('scenario');if(Object.hasOwn(names,name))showSetup(name);else showChoice(true);});
 const initial=params.get('scenario');if(Object.hasOwn(names,initial))showSetup(initial);else showChoice();
}
