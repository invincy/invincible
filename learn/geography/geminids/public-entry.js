// Public static presentation; never import the private history/account client.
const host=document.querySelector('#lesson');
// Keep the real Geminids fallback if a module, image or motion library fails.
const fallback=host.innerHTML;
try{
 const {openGeminids}=await import('./player.js?v=2026121305');
 await openGeminids();
}catch(error){
 console.error(error);
 document.body.className='';host.className='gem-standby';
 delete host.dataset.ready;delete host.dataset.motionEngine;
 host.innerHTML=fallback;
 host.querySelector('#gemLoading').textContent='The presentation could not load. Check your connection and try again.';
 const retry=host.querySelector('#gemRetry');retry.hidden=false;retry.onclick=()=>location.reload();
}
