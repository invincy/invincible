import {createStudioRenderer} from '../../creator/video-studio/adapters.js?v=2026112204';
import {encodeStudioVideo} from '../../creator/video-studio/export.js';
export async function exportPlanVideo(prepared,{signal,onProgress=()=>{}}={}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const renderer=await createStudioRenderer(canvas,prepared.manifest,prepared.timeline,prepared.brand,{getFile:prepared.getFile,signal});
 try{return await encodeStudioVideo({canvas,timeline:prepared.timeline,audioTracks:prepared.audioTracks,drawFrame:time=>renderer.draw(time,{exporting:true,signal}),signal,onProgress});}
 finally{renderer.destroy();canvas.width=canvas.height=0;}
}
