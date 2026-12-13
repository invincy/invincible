import {scenes,clamp,beatIndex,earthAt,W,H} from './model.js?v=2026121303';
import {makeGeminidRenderer} from './renderer.js?v=2026121304';
import {lessonTimeline} from '../model.js';
import {loadAudioTracks} from '../../../creator/video-studio/audio.js?v=2026112201';
import {encodeStudioVideo} from '../../../creator/video-studio/export.js?v=2026120605';

const shortScenes=scenes.map((scene,i)=>i===0?{...scene,kicker:'13–15 DECEMBER 2026',title:'Look up tonight',subtitle:'Tonight & tomorrow night',fact:'One of the strongest annual meteor showers',short:true}:{...scene,short:true});

export function shortTimeline(rows){
 const adjusted=rows.map(row=>({...row,sourceDurationSeconds:row.durationSeconds,durationSeconds:row.durationSeconds-row.trimStart-row.trimEnd,url:new URL((row.shared?'./audio/':'./short-audio/')+row.file,import.meta.url).href}));
 const timeline=lessonTimeline(adjusted);
 return {...timeline,audioClips:timeline.audioClips.map((clip,i)=>({...clip,sourceDurationSeconds:adjusted[i].sourceDurationSeconds,trimStart:adjusted[i].trimStart}))};
}
export async function makeShortComposition(canvas,rows,{gsap=globalThis.gsap}={}){
 const timeline=shortTimeline(rows),renderer=await makeGeminidRenderer(canvas,{gsap,sceneSet:shortScenes});
 const opening=document.createElement('canvas');opening.width=canvas.width;opening.height=canvas.height;
 // Cache the *source renderer's* exact opening frame, not a UI screenshot.
 renderer.drawScene(0,0,0);opening.getContext('2d').drawImage(canvas,0,0);
 const c=canvas.getContext('2d'),end=timeline.duration,fade=.72,freeze=.067;
 const outgoing=document.createElement('canvas');outgoing.width=canvas.width;outgoing.height=canvas.height;
 const oc=outgoing.getContext('2d');
 // Connected concepts only: preserve the outgoing subject while the new
 // scene arrives. Speech and clip boundaries remain untouched.
 const bridges={
  orbit:{seconds:.56,scale:1,x:0,y:0}, // fragments pull back into the stream
  entry:{seconds:.45,iris:true}, // match the orbit-view Earth to the atmospheric limb
  radiant:{seconds:.38,scale:1.06,x:0,y:-.025}, // from atmosphere to the sky
  guide:{seconds:.32,scale:1,x:0,y:0}
 };
 function draw(time){
  const p=clamp(time,0,end-1e-6),i=beatIndex(timeline,p),beat=timeline.beats[i];
  const elapsed=p-beat.startSeconds,bridge=bridges[beat.id];
  if(i>0&&bridge&&elapsed<bridge.seconds){
   const q=clamp(elapsed/bridge.seconds),e=q*q*(3-2*q);
   renderer.drawScene(i-1,1,p);
   oc.drawImage(canvas,0,0);
   renderer.drawScene(i,elapsed/beat.durationSeconds,p);
   const w=canvas.width,h=canvas.height;
   if(bridge.iris){
    // The outgoing Earth becomes a growing circular window into the
    // atmospheric view. No overlapping Sun/Earth double exposure.
    const ep=earthAt(1),k=1.52*1.025,x=(270-k*ep.y)*w/W,y=(610+k*ep.x)*h/H,r=e*Math.hypot(w,h);
    oc.save();oc.globalCompositeOperation='destination-out';oc.beginPath();oc.arc(x,y,r,0,Math.PI*2);oc.fill();oc.restore();
    c.drawImage(outgoing,0,0);
   }else {const scale=1+(bridge.scale-1)*e;c.save();c.globalAlpha=1-e;c.drawImage(outgoing,(w-w*scale)/2+w*bridge.x*e,(h-h*scale)/2+h*bridge.y*e,w*scale,h*scale);c.restore();}
  }else renderer.drawScene(i,elapsed/beat.durationSeconds,p);
  if(end-p<fade+freeze){
   const q=clamp((fade+freeze-(end-p))/fade),a=q*q*(3-2*q);
   c.save();c.globalAlpha=a;c.drawImage(opening,0,0);c.restore();
  }
 }
 return {timeline,draw,destroy(){renderer.destroy();opening.width=opening.height=outgoing.width=outgoing.height=1;}};
}
export async function exportGeminidsShort(rows,{gsap=globalThis.gsap,signal,onProgress=()=>{}}={}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const comp=await makeShortComposition(canvas,rows,{gsap});
 try{
  const audioTracks=await loadAudioTracks({scenes:[],audioClips:comp.timeline.audioClips},()=>null);
  return await encodeStudioVideo({canvas,timeline:{duration:comp.timeline.duration},audioTracks,signal,onProgress,drawFrame:comp.draw});
 }finally{comp.destroy();canvas.width=canvas.height=1;}
}
