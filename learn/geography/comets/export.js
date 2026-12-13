import {recordings} from './recordings.js?v=2026121301';
import {makeTimeline,clamp,smooth} from './model.js';
import {makeCometRenderer} from './renderer.js?v=2026121301';
import {loadAudioTracks} from '../../../creator/video-studio/audio.js?v=2026112201';
import {encodeStudioVideo} from '../../../creator/video-studio/export.js?v=2026120605';
export async function makeCometComposition(canvas,variant='short',{gsap=globalThis.gsap}={}){
 const timeline=makeTimeline(recordings,variant),renderer=await makeCometRenderer(canvas,{gsap,variant});
 const opening=document.createElement('canvas');opening.width=canvas.width;opening.height=canvas.height;
 renderer.draw(0,timeline);opening.getContext('2d').drawImage(canvas,0,0);
 const ctx=canvas.getContext('2d'),fade=.68,freeze=.065;
 const draw=time=>{const at=clamp(time,0,timeline.duration-1e-6);renderer.draw(at,timeline);
  if(variant==='short'&&timeline.duration-at<fade+freeze){const q=smooth((fade+freeze-(timeline.duration-at))/fade);ctx.save();ctx.globalAlpha=q;ctx.drawImage(opening,0,0);ctx.restore()}
 };
 return {timeline,draw,destroy(){renderer.destroy();opening.width=opening.height=1}};
}
export async function exportCometVideo(variant='short',{gsap=globalThis.gsap,signal,onProgress=()=>{},sampleSeconds}={}){
 const canvas=document.createElement('canvas');const landscape=variant==='documentary';canvas.width=landscape?1920:1080;canvas.height=landscape?1080:1920;
 const comp=await makeCometComposition(canvas,variant,{gsap});
 try{const tracks=await loadAudioTracks({scenes:[],audioClips:comp.timeline.audioClips},()=>null);
 return await encodeStudioVideo({canvas,timeline:{duration:Math.min(sampleSeconds??Infinity,comp.timeline.duration)},audioTracks:tracks,signal,onProgress,drawFrame:comp.draw});
 }finally{comp.destroy();canvas.width=canvas.height=1}
}
