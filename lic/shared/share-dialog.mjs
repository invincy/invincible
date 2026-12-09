import {getPlan,sharingFor} from './plans.mjs?v=13';
function start(){
 const params=new URLSearchParams(location.search),readonly=params.get('view')==='shared';
 if(params.get('render')==='video')return;
 const plan=getPlan(document.body.dataset.licPlan),sharing=sharingFor(plan);
 const sharedResult=readonly?sharing.read(location.search).result:null;
 if(readonly&&!sharedResult)return;
 let profile={...plan.defaults},result=null,sourceKey=null;
 const dialog=document.createElement('dialog');dialog.className='lic-share-dialog';dialog.setAttribute('aria-labelledby','licShareTitle');
 dialog.innerHTML='<header><h2 id="licShareTitle"></h2><button type="button" class="lic-share-close" aria-label="Close sharing">×</button></header><p class="lic-share-intro">Details चुनें, फिर link या video भेजें।</p><form class="lic-share-form" novalidate></form><p class="lic-share-error" role="alert"></p><p class="lic-share-preview" aria-live="polite"></p><p class="lic-share-note"></p><section class="plan-share-tools" aria-label="Share this plan"></section><section class="plan-video-tools" aria-label="Create a plan video"></section>';
 document.body.append(dialog);dialog.querySelector('h2').textContent=plan.title+' · Share';dialog.querySelector('.lic-share-note').textContent=plan.note;
 const form=dialog.querySelector('form'),error=dialog.querySelector('.lic-share-error'),preview=dialog.querySelector('.lic-share-preview');
 const shareTools=sharing.mount(dialog.querySelector('.plan-share-tools'),()=>readonly?sharedResult:result),videoTools=readonly?null:globalThis.mountPlanVideoTools(dialog.querySelector('.plan-video-tools'),()=>result,{sharing,title:plan.title,loadVideo:plan.loadVideo,note:plan.videoNote,filename:plan.folder+'-plan.mp4'});
 if(readonly){
  dialog.querySelector('.lic-share-intro').textContent='Share this presentation with the selected plan details.';
  form.remove();error.remove();dialog.querySelector('.lic-share-note').remove();dialog.querySelector('.plan-video-tools').remove();
  dialog.dataset.readonly='true';
 }
 function update(){try{result=plan.model().calculate(profile);error.textContent='';preview.textContent=plan.preview(result);}catch(e){result=null;error.textContent=e.message;preview.textContent='';}shareTools.update();videoTools.update();}
 function fields(){form.replaceChildren();for(const field of plan.fields(profile)){
  const label=document.createElement('label'),caption=document.createElement('span');caption.textContent=field.label;label.append(caption);
  const input=document.createElement(field.type==='select'?'select':'input');input.id='planShare-'+field.key;input.name=field.key;
  if(field.type==='select')for(const [value,text] of field.options){const option=new Option(text,String(value));input.add(option);}
  else{input.type=field.type;for(const key of ['min','max','step'])if(field[key]!==undefined)input[key]=field[key];}
  if(field.type==='checkbox'){input.checked=profile[field.key];label.classList.add('lic-share-checkbox');}else input.value=profile[field.key];
  input.addEventListener(field.type==='number'?'input':'change',()=>{profile[field.key]=field.type==='checkbox'?input.checked:plan.numeric.includes(field.key)?Number(input.value):input.value;plan.normalize(profile,field.key);if(['age','ppt'].includes(field.key)){fields();form.elements.namedItem(field.key)?.focus();}update();});
  label.append(input);form.append(label);
 }}
 form.addEventListener('submit',e=>e.preventDefault());dialog.querySelector('.lic-share-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>videoTools?.reset());
 // Keep presentation shortcuts and its older focus trap outside the native modal.
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 function open(){document.dispatchEvent(new Event('lic:share-open'));if(readonly){preview.textContent=plan.preview(sharedResult);shareTools.update();}else{const current={...plan.defaults,...plan.current()},nextSource=JSON.stringify(current);if(nextSource!==sourceKey){profile=current;sourceKey=nextSource;}fields();update();}dialog.showModal();}
 const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 12v8h14v-8"/></svg>';
 function button(){const b=document.createElement('button');b.type='button';b.className='lic-share-trigger';b.setAttribute('aria-label','Share presentation');b.title='Share presentation';b.innerHTML=icon+'<span>Share</span>';b.addEventListener('click',open);return b;}
 const headers=[...document.querySelectorAll('#layerNav,.scene-two-nav,[data-plan-share-header]')];
 if(headers.length)for(const header of headers){const home=header.querySelector('a[aria-label="Home"],a[aria-label="Invincible Home"],a[aria-label="Restart presentation"]');if(home){const group=document.createElement('div');group.className='lic-share-nav-actions';home.before(group);group.append(button(),home);}else header.append(button());}
 else {const header=document.querySelector('[data-life-share-header]')||document.querySelector('.plan-header')||document.querySelector('main');header.append(button());}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
