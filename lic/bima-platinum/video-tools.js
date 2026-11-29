(function(){
 'use strict';
 globalThis.mountBimaVideoTools=function(host,getResult){
  if(!host)return null;
  host.innerHTML='<button type="button" data-video="create">Create video</button><button type="button" data-video="cancel" hidden>Cancel</button><p class="plan-video-status" role="status" aria-live="polite"></p><div class="plan-video-result" hidden><video controls playsinline preload="metadata" aria-label="Your plan video"></video><a data-video="download">Download MP4</a><button type="button" data-video="share" hidden>Share video</button></div>';
  const find=key=>host.querySelector(`[data-video="${key}"]`),status=host.querySelector('.plan-video-status'),output=host.querySelector('.plan-video-result'),video=host.querySelector('video');
  let controller=null,url=null,blob=null,profileKey=null,videoLink=null;
  const key=r=>r?globalThis.BimaSharing.url(r):null;
  function clear(){controller?.abort();controller=null;video.pause();video.removeAttribute('src');video.load();if(url)URL.revokeObjectURL(url);url=blob=videoLink=null;output.hidden=true;find('cancel').hidden=true;}
  function update(){const r=getResult(),next=key(r);if(next!==profileKey){clear();status.textContent='Five narrated benefits · MP4 · selected amounts';profileKey=next;}find('create').disabled=!r||!!controller;}
  find('create').addEventListener('click',async()=>{
   clear();const r=getResult();if(!r)return;const snapshot={...r},task=new AbortController();controller=task;find('create').disabled=true;find('cancel').hidden=false;status.textContent='Preparing your video… Keep this page open.';
   try{
    const {preparePlanVideo,exportPlanVideo}=await import('./video.mjs?v=1');task.signal.throwIfAborted();
    const prepared=await preparePlanVideo(snapshot,{signal:task.signal,onStatus:value=>status.textContent=value});
    const result=await exportPlanVideo(prepared,{signal:task.signal,onProgress:({progress})=>status.textContent=`Creating video… ${Math.round(progress*100)}%`});
    task.signal.throwIfAborted();blob=result;url=URL.createObjectURL(blob);video.src=url;videoLink=globalThis.BimaSharing.url(snapshot);output.hidden=false;find('download').href=url;find('download').download='Bima-Platinum-plan.mp4';
    const file=new File([blob],'Bima-Platinum-plan.mp4',{type:'video/mp4'});find('share').hidden=!navigator.canShare?.({files:[file]});
    status.textContent='Video ready · five original recordings. Booster deferral remains available in the interactive link.';
   }catch(error){if(controller===task)status.textContent=error.name==='AbortError'?'Video creation cancelled.':error.message;}
   finally{if(controller===task){controller=null;find('cancel').hidden=true;update();}}
  });
  find('cancel').addEventListener('click',()=>{clear();status.textContent='Video creation cancelled.';update();});
  find('share').addEventListener('click',async()=>{if(!blob)return;try{await navigator.share({files:[new File([blob],'Bima-Platinum-plan.mp4',{type:'video/mp4'})],title:'Bima Platinum',text:'Explore this plan: '+videoLink});status.textContent='Video shared.';}catch(error){status.textContent=error.name==='AbortError'?'Sharing cancelled.':'Use Download MP4, then attach the video in your messaging app.';}});
  window.addEventListener('pagehide',()=>{clear();status.textContent='Five narrated benefits · MP4 · selected amounts';update();});update();return {update};
 };
})();
