// Snapshot only public playback information. Never serialize the editor manifest.
export function webChapters({timeline,startSeconds=0}) {
 return timeline.scenes.map(scene=>scene.startSeconds-startSeconds)
  .filter(t=>t>=-1e-6 && t<timeline.duration-1e-6)
  .map(t=>Math.max(0,t)).sort((a,b)=>a-b);
}

export async function checkAudio(blob,seconds,expected) {
 if(!expected)return 'No audio was included.';
 if(seconds>180 || blob.size>64*1024*1024)return 'Audio check skipped for a large export. Listen before sharing.';
 try {
  const context=new OfflineAudioContext(1,1,24000);
  const audio=await context.decodeAudioData(await blob.arrayBuffer());
  let peak=0;
  for(let c=0;c<audio.numberOfChannels;c++){
   const samples=audio.getChannelData(c);
   for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));
  }
  if(peak<0.001)return 'Audio seems silent or extremely quiet. Check the mix.';
  return 'Audio detected · peak '+(20*Math.log10(peak)).toFixed(1)+' dBFS.';
 } catch {return 'Audio could not be decoded here. Listen before sharing.';}
}

const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function playerPage({title,times},src) {
 if(!/^data:video\/mp4;base64,[a-zA-Z0-9+/=]+$/.test(src))throw Error('Expected an embedded MP4.');
 const heading=escapeText(title||'Presentation');
 const buttons=times.map((t,i)=>{
  if(!Number.isFinite(t)||t<0)throw Error('Invalid chapter time.');
  return '<button data-time="'+t+'">Scene '+(i+1)+' <small>'+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'</small></button>';
 }).join('');
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${heading}</title>
<style>
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:#f3f7fc;color:#142641;font:16px system-ui}
main{margin:auto;max-width:1340px;padding: max(12px,env(safe-area-inset-top)) clamp(12px,3vw,40px) max(12px,env(safe-area-inset-bottom))}
header,footer,button,h2{display:flex;align-items:center;gap:10px}
header{margin-bottom:12px;min-height:48px}
h1{flex:1;font-size:clamp(19px,2vw,26px);letter-spacing:-.035em;margin:0;overflow-wrap:anywhere}
button{border:0;min-height:46px;min-width:46px;justify-content:center;border-radius:14px;background:white;color:inherit;cursor:pointer;font:600 15px system-ui;padding:0 12px}
button:hover:enabled{background:#ddeaff}button:disabled{opacity:.4;cursor:default}
:focus-visible{outline:3px solid #175bdb;outline-offset:-3px}
article{display:grid;grid-template-columns:minmax(0,1fr) clamp(250px,24vw,330px);gap:20px}
section,aside{min-width:0}
video{display:block;width:100%;height:calc(100dvh - 180px);min-height:200px;background:#080e19;border-radius:20px;object-fit:contain}
footer{justify-content:center;margin-top:12px}
#toggle{min-width:122px;background:#145de0;color:white;padding:0 20px}#toggle:hover{background:#104db9}
aside{border-radius:20px;background:white;padding:8px;display:flex;flex-direction:column;max-height:calc(100dvh - 120px)}
h2{margin:0;padding:14px 12px 18px;font-size:18px;justify-content:space-between}
nav{overflow:auto;position:relative;overscroll-behavior:contain}
nav button{width:100%;justify-content:space-between;min-height:54px;padding:0 16px;font-weight:500}
small{font:500 14px system-ui;font-variant-numeric:tabular-nums;color:#53627b}
[aria-current]{color:#1255c5;background:#e6efff;font-weight:700}
[aria-current] small{color:inherit}
#open{display:none}#note:not(:empty){padding:10px 0;font-size:14px}
@media(max-width:779px){
 article{display:block}aside,.browsing section{display:none}
 .browsing aside{display:flex;max-height:calc(100dvh - 110px)}
 video{height:auto;max-height:calc(100dvh - 212px);min-height:0;border-radius:16px}
 #open{display:flex;width:100%;margin-top:10px;color:#1454bb}
 #share span{display:none}footer{gap:8px}#toggle{flex:1;padding:0 6px}
 h1{font-size:18px}header{gap:6px;margin-bottom:8px}
}
@media(max-height:510px) and (orientation:landscape){
 article{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:10px}
 aside{display:flex;max-height:calc(100dvh - 85px)}#open{display:none}
 video{height:calc(100dvh - 145px);min-height:0;max-height:none}
 footer{margin-top:6px}
}
</style>
<main><header><button id="back" hidden>${icon('back')}</button><h1>${heading}</h1>
<button id="share" aria-label="Share scene" hidden>${icon('share')}<span>Share</span></button></header>
<article><section><video id="film" aria-label="Presentation" playsinline controls preload="metadata" src="${src}"></video>
<footer><button id="prev" aria-label="Previous scene">${icon('prev')}</button>
<button id="toggle">${icon('toggle')}<span>Play</span></button>
<button id="next" aria-label="Next scene">${icon('next')}</button></footer>
<button id="open" aria-label="Browse scenes">${icon('open')}<span id="position">Scenes</span></button></section>
<aside><h2>Scenes <small>${times.length}</small></h2><nav id="list" aria-label="Scenes">${buttons}</nav></aside></article>
<div id="note" role="status"></div><a id="download" download="presentation.mp4" hidden>Download MP4</a></main>
<script>(${runPlayer.toString()})();</script></html>`;
}

export function previewPage(page,filename,report){
 const modal=document.createElement('dialog');
 const url=URL.createObjectURL(page);
 modal.setAttribute('aria-label','Website preview');
 modal.style.cssText='width:min(1280px,100vw);height:96dvh;max-width:100%;max-height:100dvh;border:0;border-radius:16px;padding:0;background:#f3f7fc;color:#142641;font:14px system-ui';
 modal.innerHTML=`<div style="display:flex;flex-direction:column;height:100%">
 <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px">
 <button style="min-height:46px;border:0;background:transparent;color:inherit;font:600 15px system-ui;cursor:pointer">← Studio</button>
 <a style="padding:14px;background:#145de0;color:white;border-radius:12px;text-decoration:none;font-weight:600">Download HTML</a></div>
 <div style="padding:0 16px 8px" role="status"></div>
 <iframe title="Interactive website preview" allowfullscreen style="border:0;width:100%;flex:1;min-height:0"></iframe></div>`;
 const link=modal.querySelector('a');
 link.href=url;link.download=filename;
 modal.querySelector('[role=status]').textContent=report;
 modal.querySelector('iframe').src=url;
 modal.querySelector('button').onclick=()=>modal.close();
 modal.onclose=()=>{modal.remove();URL.revokeObjectURL(url)};
 document.body.append(modal);modal.showModal();
 return modal;
}

function runPlayer(){
 const byId=id=>document.getElementById(id);
 const video=byId('film'),share=byId('share'),back=byId('back'),list=byId('list');
 const open=byId('open'),prev=byId('prev'),next=byId('next'),note=byId('note');
 const rows=[...list.querySelectorAll('button')],times=rows.map(row=>Number(row.dataset.time));
 const mobile=matchMedia('(max-width:779px) and (min-height:511px), (max-width:779px) and (orientation:portrait)');
 let current=-2,failed=false;
 const active=()=>times.findLastIndex(t=>t<=video.currentTime+.001);
 function update(){
  const i=active();
  prev.disabled=failed||i<=0;
  next.disabled=failed||i>=rows.length-1;
  share.disabled=failed||i<0;
  byId('toggle').disabled=failed;
  if(i===current)return;
  rows[current]?.removeAttribute('aria-current');
  current=i;
  rows[i]?.setAttribute('aria-current','true');
  byId('position').textContent=i<0?'Scenes':'Scene '+(i+1)+' of '+rows.length;
  if(!mobile.matches && !list.matches(':focus-within,:hover'))reveal();
 }
 function reveal(){
  const row=rows[current];
  if(row)list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2;
 }
 function render(){
  const state=history.state||{};
  const browsing=mobile.matches&&state.list;
  document.body.classList.toggle('browsing',!!browsing);
  back.hidden=!browsing&&!state.depth;
  back.setAttribute('aria-label',browsing?'Back to video':'Back to previous position');
  update();
  reveal();
 }
 function remember(){
  history.replaceState({...history.state,time:video.currentTime},'');
 }
 function choose(i){
  if(!rows[i]||failed)return;
  video.pause();
  const state=history.state||{};
  if(!state.list)remember();
  const url='#scene-'+(i+1);
  const entry={depth:(state.depth||0)+1,time:times[i]};
  if(state.list)history.replaceState(entry,'',url);
  else history.pushState(entry,'',url);
  video.currentTime=times[i];
  render();
  if(mobile.matches)open.focus();
 }
 open.onclick=()=>{
  video.pause();remember();
  history.pushState({...history.state,list:true},'');
  render();(rows[current]||rows[0])?.focus();
 };
 back.onclick=()=>history.back();
 window.onpopstate=()=>{
  video.pause();
  if(history.state?.time!=null)video.currentTime=history.state.time;
  render();
  if(mobile.matches&&!history.state?.list)open.focus();
 };
 window.onkeydown=e=>{
  if(e.key==='Escape'&&history.state?.list)history.back();
 };
 mobile.onchange=()=>{if(!mobile.matches&&history.state?.list)history.back();else render()};
 rows.forEach((row,i)=>row.onclick=()=>choose(i));
 prev.onclick=()=>choose(current-1);
 next.onclick=()=>choose(current+1);
 const toggle=byId('toggle');
 function playback(){
  const label=video.ended?'Replay':video.paused?'Play':'Pause';
  toggle.querySelector('span').textContent=label;
  toggle.querySelector('path').setAttribute('d',video.paused?'M7 4l12 8-12 8z':'M8 5v14m8-14v14');
 }
 video.onplay=video.onpause=video.onended=playback;
 toggle.onclick=()=>{
  if(!video.paused){video.pause();return}
  if(video.ended)video.currentTime=0;
  video.play().catch(()=>note.textContent='Use the video controls to start playback.');
 };
 function start(){
  const index=Number(location.hash.match(/^#scene-([0-9]+)$/)?.[1])-1;
  video.currentTime=history.state?.time??times[index]??0;
  remember();render();
 }
 if(video.readyState)start();else video.onloadedmetadata=start;
 video.ontimeupdate=update;
 video.onseeked=update;
 function error(){
  failed=true;note.textContent='Playback unavailable. Download the MP4 and try another player.';
  byId('download').hidden=false;
  byId('download').href=video.src;
  rows.forEach(row=>row.disabled=true);open.disabled=true;update();
 }
 video.onerror=error;if(video.error)error();
 share.hidden=!/^https?:$/.test(location.protocol);
 share.onclick=async()=>{
  const url=new URL(location.href);url.hash='scene-'+(active()+1);
  try{
   if(navigator.share)await navigator.share({title:document.title,url:url.href});
   else{await navigator.clipboard.writeText(url.href);note.textContent='Scene link copied.'}
  }catch(e){if(e.name!=='AbortError')window.prompt('Copy scene link',url.href)}
 };
 render();
}

const icons={
 back:'M20 12H4m7-7-7 7 7 7',share:'M12 15V3m-5 5 5-5 5 5M5 12v8h14v-8',
 prev:'M6 5v14m12-14L9 12l9 7z',next:'M18 5v14M6 5l9 7-9 7z',
 toggle:'M7 4l12 8-12 8z',open:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11'
};
function icon(name){
 return '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
}

export async function webFile(blob,meta){
 if(blob.size>64*1024*1024)throw Error('Web pages currently support up to 64 MB. Export a shorter selection.');
 const src=await new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(reader.error);
  reader.readAsDataURL(blob.slice(0,blob.size,'video/mp4'));
 });
 return new Blob([playerPage(meta,src)],{type:'text/html;charset=utf-8'});
}
