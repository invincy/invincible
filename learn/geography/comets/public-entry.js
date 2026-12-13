const host=document.querySelector('#lesson'),fallback=host.innerHTML;
try{const {openComets}=await import('./player.js?v=2026121301');await openComets()}
catch(error){console.error(error);document.body.className='';host.className='comet-standby';delete host.dataset.ready;delete host.dataset.motionEngine;host.innerHTML=fallback;host.querySelector('#cometLoading').textContent='The chapter could not load. Check your connection and retry.';const b=host.querySelector('#cometRetry');b.hidden=false;b.onclick=()=>location.reload()}
