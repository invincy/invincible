/* Public presentation links contain only validated plan inputs, never customer records. */
(function(root){
  'use strict';
  root.createPlanSharing=function({model,keys,numeric=[],booleans=[],title,cover,base,context={}}) {
  function read(search) {
    const params=new URLSearchParams(search),shared=params.get('view')==='shared';
    if(!shared)return {shared:false,result:null};
    try {
      const profile={};
      for(const key of keys) {
        if(params.getAll(key).length!==1)throw Error('Incomplete plan link');
        const value=params.get(key);
        if(numeric.includes(key)) {
          if(!/^\d+$/.test(value))throw Error('Invalid plan link');
          profile[key]=Number(value);
        } else if(booleans.includes(key)) {
          if(!['true','false'].includes(value))throw Error('Invalid plan link');
          profile[key]=value==='true';
        } else profile[key]=value;
      }
      return {shared:true,result:model.calculate(profile)};
    } catch {return {shared:true,result:null};}
  }
  function url(result,path='index.html',baseUrl=base||root.location.href) {
    model.calculate(result);
    const target=new URL(path,baseUrl);target.search='';target.hash='';
    target.searchParams.set('view','shared');
    for(const key of keys)target.searchParams.set(key,String(result[key]));
    const params=new URLSearchParams(root.location?.search??new URL(baseUrl).search);
    for(const [key,allowed] of Object.entries(context))if(allowed.includes(params.get(key)))target.searchParams.set(key,params.get(key));
    return target.href;
  }
  function summary(host,result) {
    host.innerHTML='<legend>Your shared plan</legend>';
    const title=document.createElement('p');title.className='shared-plan-heading';
    if(!result){title.textContent='यह plan link अधूरा या invalid है। Sender से नया link लें।';host.appendChild(title);return;}
    title.textContent=model.money(cover(result))+' cover';host.appendChild(title);
    const details=document.createElement('p');details.className='shared-plan-details';
    details.textContent=`Age ${result.age===0?'under 1':result.age} · Pay for ${result.ppt} years · Term ${result.term} years`;
    host.appendChild(details);
    const premium=document.createElement('p');premium.className='policy-premium-preview';premium.textContent=`Premium ${model.money(result.installment)} / ${result.period}`;host.appendChild(premium);
    const note=document.createElement('p');note.className='policy-profile-note';note.textContent='Read-only presentation · कोई login ज़रूरी नहीं';host.appendChild(note);
  }
  function mount(host,getResult) {
    host.innerHTML='<div class="plan-share-actions"><button type="button" data-share-action="share">Share plan</button><button type="button" data-share-action="copy">Copy link</button></div><p class="plan-share-note">Public link · Anyone with the link can view</p><p class="plan-share-status" role="status" aria-live="polite"></p><label class="plan-share-manual" hidden>Copy this link<input type="url" readonly aria-label="Public plan link"></label>';
    const status=host.querySelector('.plan-share-status'),manual=host.querySelector('.plan-share-manual'),input=manual.querySelector('input');
    async function copy(link) {
      try {await root.navigator.clipboard.writeText(link);status.textContent='Link copied';manual.hidden=true;}
      catch {manual.hidden=false;input.value=link;input.focus();input.select();status.textContent='यह link copy करके भेजें।';}
    }
    for(const button of host.querySelectorAll('button'))button.addEventListener('click',async()=>{
      const result=getResult();if(!result)return;
      const link=url(result);status.textContent='';
      if(button.dataset.shareAction==='copy'||!root.navigator.share){await copy(link);return;}
      try {await root.navigator.share({title,text:`Your ${model.money(cover(result))} plan · no login needed`,url:link});status.textContent='Share options opened';}
      catch(error){if(error.name==='AbortError')status.textContent='Sharing cancelled';else await copy(link);}
    });
    const update=()=>{const valid=Boolean(getResult());for(const button of host.querySelectorAll('button'))button.disabled=!valid;status.textContent='';manual.hidden=true;input.value='';};
    update();return {update};
  }
  return {read,url,summary,mount};
  };
})(globalThis);
