import {scenes,clamp,beatIndex} from './model.js?v=2026121302';
import {makeGeminidRenderer} from './renderer.js?v=2026121302';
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
 const c=canvas.getContext('2d'),end=timeline.duration,fade=1.35,freeze=.23;
 function draw(time){
  const p=clamp(time,0,end-1e-6),i=beatIndex(timeline,p),beat=timeline.beats[i];
  renderer.drawScene(i,(p-beat.startSeconds)/beat.durationSeconds,p);
  if(end-p<fade+freeze){
   const q=clamp((fade+freeze-(end-p))/fade),a=q*q*(3-2*q);
   c.save();c.globalAlpha=a;c.drawImage(opening,0,0);c.restore();
  }
 }
 return {timeline,draw,destroy(){renderer.destroy();opening.width=opening.height=1;}};
}
export async function exportGeminidsShort(rows,{gsap=globalThis.gsap,signal,onProgress=()=>{}}={}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const comp=await makeShortComposition(canvas,rows,{gsap});
 try{
  const audioTracks=await loadAudioTracks({scenes:[],audioClips:comp.timeline.audioClips},()=>null);
  return await encodeStudioVideo({canvas,timeline:{duration:comp.timeline.duration},audioTracks,signal,onProgress,drawFrame:comp.draw});
 }finally{comp.destroy();canvas.width=canvas.height=1;}
}
