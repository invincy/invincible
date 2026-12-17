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
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0a111b;color:#f2f6ff;font:16px system-ui}main{max-width:980px;margin:auto;padding:clamp(14px,4vw,40px)}
h1{font-size:clamp(20px,4vw,32px);letter-spacing:-.03em;overflow-wrap:anywhere}
video{width:100%;max-height:66dvh;display:block;border-radius:16px;background:black}
nav,footer{display:flex;gap:8px;padding:14px 0;overflow:auto}
button{white-space:nowrap;font:inherit;background:#1c293c;color:inherit;padding:12px 16px;border:0;border-radius:12px;cursor:pointer}
small{opacity:.72;margin-left:6px}button[aria-current],#watch{background:#9fd4ff;color:#07192a}footer{flex-wrap:wrap;align-items:center}
</style><main><h1>${heading}</h1><video playsinline controls preload="metadata" src="${src}"></video>
<nav aria-label="Explore scenes">${buttons}</nav>
<footer><button id="watch">Watch from start</button><button id="share" hidden>Share scene</button><span role="status"></span></footer></main>
<script>
const video=document.querySelector('video'),buttons=[...document.querySelectorAll('[data-time]')],share=document.querySelector('#share'),note=document.querySelector('[role=status]');
function active(){return buttons.findLastIndex(b=>Number(b.dataset.time)<=video.currentTime+.001)}
function update(){const i=active();buttons.forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});share.disabled=i<0}
function seek(t){video.currentTime=t;update()}
buttons.forEach(b=>b.onclick=()=>{video.pause();seek(Number(b.dataset.time))});
function restore(){const n=Number(location.hash.slice(7));if(location.hash.startsWith('#scene-')&&Number.isInteger(n)&&buttons[n-1])seek(Number(buttons[n-1].dataset.time));else update()}
if(video.readyState)restore();else video.onloadedmetadata=restore;
window.onhashchange=restore;video.ontimeupdate=update;
video.onerror=()=>note.textContent='This browser cannot play the exported MP4.';
document.querySelector('#watch').onclick=()=>{seek(0);video.play().catch(()=>note.textContent='Use the video controls to play.')};
share.hidden=!/^https?:$/.test(location.protocol);
share.onclick=async()=>{const url=new URL(location.href);url.hash='scene-'+(active()+1);
try{if(navigator.share)await navigator.share({title:document.title,url:url.href});else{await navigator.clipboard.writeText(url.href);note.textContent='Scene link copied.'}}
catch(e){if(e.name!=='AbortError')window.prompt('Copy scene link',url.href)}};
</script></html>`;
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
