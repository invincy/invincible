// Remote jobs are durable; this panel is only a controller, never the renderer.
export function createCloudRenderClient(accountId){
 return async data=>{
  const [{auth,authReady},{mapAssetCall}]=await Promise.all([import('../../shared/firebase-client.js'),import('../map-assets-client.js?v=2026112201')]);await authReady;
  if(auth.currentUser?.uid!==accountId)throw Error('Your account changed. Reopen the video.');
  let result;try{result=await mapAssetCall('creatorRender',data);}catch(error){if(error.code==='functions/not-found'||error.code==='functions/unimplemented')throw Error('Cloud export has not been activated yet. Local export is still available.');throw error;}
  if(auth.currentUser?.uid!==accountId)throw Error('Your account changed. Reopen the video.');return result;
 };
}
export function mountCloudRender(root,{call,projectId,save,getRevision,isCurrent=()=>true,pollMs=4000}){
 root.innerHTML='<div class="vs-actions"><button type="button" data-cloud-render disabled>Render in cloud</button><button type="button" data-cloud-cancel hidden>Cancel cloud render</button><button type="button" data-cloud-download hidden>Download cloud MP4</button><button type="button" data-cloud-refresh>Refresh</button></div><p class="vs-help" role="status" aria-live="polite" data-cloud-status>Checking cloud export…</p><progress data-cloud-progress max="1" value="0" hidden></progress>';
 const $=q=>root.querySelector(q),start=$('[data-cloud-render]'),cancel=$('[data-cloud-cancel]'),download=$('[data-cloud-download]'),status=$('[data-cloud-status]'),progress=$('[data-cloud-progress]');
 let disposed=false,timer=null,job=null,available=false,busy=false;
 const current=()=>!disposed&&isCurrent();
 function show(value){if(current())status.textContent=value;}
 function paint(){
  if(!current())return;
  const active=job&&['dispatching','queued','rendering'].includes(job.status);
  start.disabled=busy||!available||active;cancel.hidden=!active;download.hidden=job?.status!=='completed';progress.hidden=!active;progress.value=job?.progress||0;
  if(job){const stale=job.revision!==getRevision()?' This export uses saved revision '+job.revision+'.':'';
   show(({dispatching:'Submitting render…',queued:'Queued. You can close this page; the cloud will finish the video.',rendering:'Rendering in cloud · '+Math.round(job.progress*100)+'%',completed:'MP4 ready. Download it on any device.',cancelled:'Cloud render cancelled.',failed:job.error||'Cloud render failed.'}[job.status]||job.status)+stale);
  }
 }
 function schedule(){clearTimeout(timer);if(current()&&job&&['dispatching','queued','rendering'].includes(job.status))timer=setTimeout(()=>refresh().catch(error=>{show(error.message+' Use Refresh to reconnect.');}),pollMs);}
 async function refresh(){const result=await call({action:'latest',projectId});if(!current())return;job=result.job;paint();schedule();}
 async function run(fn){if(busy||!current())return;busy=true;paint();try{await fn();}catch(error){show(error.message);}finally{busy=false;if(current()){start.disabled=!available||Boolean(job&&['dispatching','queued','rendering'].includes(job.status));}}}
 start.onclick=()=>run(async()=>{show('Saving the current video…');if(!await save())throw Error('Save the video to your account first.');if(!current())return;const result=await call({action:'submit',projectId,revision:getRevision()});if(!current())return;job=result.job;paint();schedule();});
 cancel.onclick=()=>run(async()=>{const result=await call({action:'cancel',projectId,jobId:job.id});if(!current())return;job=result.job;paint();schedule();});
 download.onclick=()=>run(async()=>{const {url}=await call({action:'download',projectId,jobId:job.id});if(!current())return;const link=document.createElement('a');link.href=url;link.rel='noopener';link.download='creator-video.mp4';link.click();});
 $('[data-cloud-refresh]').onclick=()=>run(async()=>{const caps=await call({action:'capabilities'});if(!current())return;available=caps.available;show(caps.message);await refresh();paint();});
 const ready=(async()=>{try{const caps=await call({action:'capabilities'});if(!current())return;available=caps.available;show(caps.message);await refresh();}catch(error){show('Cloud export unavailable. '+error.message);}finally{paint();}})();
 return{ready,refresh,destroy(){disposed=true;clearTimeout(timer);root.replaceChildren();}};
}
