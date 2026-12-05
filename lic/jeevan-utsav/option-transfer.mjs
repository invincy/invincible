const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
const curve=(a,b,c,t)=>(1-t)**2*a+2*(1-t)*t*b+t*t*c;

// Each symbol makes one journey and settles. No modulo/reset while visible.
export function optionTransferFrame(seconds,cues,mode){
 const start=cues.find(c=>c.key===mode)?.start??Infinity;
 const local=Math.max(0,seconds-start);
 const coins=[0,1,2].map(i=>{
  const elapsed=seconds-start-.3-i*.42,p=clamp(elapsed/1.15),t=ease(p);
  const regular=mode==='regular';
  return {
   x:regular?curve(32,64,82+i*3,t):curve(52+i*4,66,62+i*2,t),
   y:regular?curve(18,7,52+i*3,t):curve(-2,-3,55,t),
   opacity:elapsed<0?0:ease(elapsed/.14)*(regular?1:1-ease((p-.72)/.28)),
   scale:1-.22*t,rotate:-12*(1-t),complete:p===1
  };
 });
 return {coins,charge:coins.filter(c=>c.complete).length/3,local};
}

export function optionTransferMarkup(mode){
 const regular=mode==='regular';
 const back=regular?
  '<path d="M8 15l16-8 16 8ZM12 19v12M23 19v12M34 19v12M7 34h34M62 61h15l10-10c5-4 11-1 7 4l-9 13H61l-11-7M44 58l8-8 12 12-8 8"/><path class="transfer-route" d="M42 23Q73 18 83 47"/>':
  '<path d="M34 35l48-15 8 15M30 35h65v37H30Z"/>';
 const front=regular?'':
  '<svg class="transfer-front" viewBox="0 0 120 84"><path class="wallet-face" d="M30 42h65v30H30Z"/><path d="M30 42h65M78 49h20v14H78Z"/><path class="wallet-level" d="M40 54h23M40 61h30"/></svg>';
 return '<span class="option-transfer transfer-'+mode+'" data-transfer="'+mode+'" aria-hidden="true"><svg viewBox="0 0 120 84">'+back+'</svg><span class="transfer-coins">'+[0,1,2].map(i=>'<i data-coin="'+i+'">₹</i>').join('')+'</span>'+front+'</span>';
}

export function drawOptionTransfers(scene,seconds,cues){
 scene.querySelectorAll('[data-transfer]').forEach(el=>{
  const frame=optionTransferFrame(seconds,cues,el.dataset.transfer);
  el.style.setProperty('--wallet-charge',String(frame.charge));
  el.querySelectorAll('[data-coin]').forEach((coin,i)=>{
   const v=frame.coins[i];
   coin.style.opacity=String(v.opacity);
   coin.style.transform='translate('+(v.x-9)+'px,'+(v.y-9)+'px) rotate('+v.rotate+'deg) scale('+v.scale+')';
  });
 });
}
