// Prefix the existing selected-policy export with the same opening used on the page.
// Video frames are decoded by the native Studio renderer, never screen captured.
import {createStudioRenderer} from '../../creator/video-studio/adapters.js?v=2026120607';
import {decodeVoiceover} from '../../creator/video-studio/audio.js?v=2026112201';
import {validateManifest,compileTimeline} from '../../creator/video-studio/model.js?v=2026120607';

export async function prependAnniversary(prepared,{signal,onStatus=()=>{}}={}){
 let renderer;
 const dispose=prepared.dispose;
 try{
  onStatus('Preparing the anniversary opening…');
  const url=new URL('assets/anniversary-opening.mp4',import.meta.url).href;
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error('The anniversary opening could not load.');
  const original=await response.blob(),buffer=await decodeVoiceover(original);
  signal?.throwIfAborted();
  const {Input,BlobSource,ALL_FORMATS}=await import('../../creator/vendor/studio-video.mjs');
  const source=new Input({source:new BlobSource(original),formats:ALL_FORMATS});
  let durationSeconds;
  try{const track=await source.getPrimaryVideoTrack();if(!track)throw Error('The anniversary video track is missing.');durationSeconds=Math.min(await track.computeDuration(),buffer.duration);}
  finally{source.dispose();}
  const scene={id:'bima-anniversary-opening',name:'An Anniversary Promise',startSeconds:0,durationSeconds,engineType:'video',engineData:{assetId:'bima-anniversary-film',trimStart:0,fit:'contain'},overlays:[]};
  const asset={id:'bima-anniversary-film',name:'Anniversary opening',fileId:'bima-anniversary-film'};
  const clip={id:'bima-anniversary-audio',fileId:'bima-anniversary-film',name:'Anniversary opening · Aoede 1.2×',role:'voiceover',startSeconds:0,trimStart:0,durationSeconds,gain:1,fadeIn:0,fadeOut:0};
  const opening=validateManifest({...prepared.manifest,scenes:[scene],assets:[asset],audioClips:[clip]});
  const openingTimeline=compileTimeline(opening,prepared.brand);
  const canvas=document.createElement('canvas');canvas.width=prepared.width;canvas.height=prepared.height;
  renderer=await createStudioRenderer(canvas,opening,openingTimeline,prepared.brand,{getFile:async()=>original,signal});
  const draw=prepared.draw,tracks=prepared.audioTracks,getFile=prepared.getFile;
  prepared.manifest=validateManifest({...prepared.manifest,scenes:[scene,...prepared.manifest.scenes.map(s=>({...s,startSeconds:s.startSeconds+durationSeconds}))],assets:[...prepared.manifest.assets,asset],audioClips:[clip,...prepared.manifest.audioClips.map(c=>({...c,startSeconds:c.startSeconds+durationSeconds}))]});
  prepared.timeline=compileTimeline(prepared.manifest,prepared.brand);
  prepared.audioTracks=[{...clip,buffer},...tracks.map(t=>({...t,startSeconds:t.startSeconds+durationSeconds}))];
  prepared.getFile=async id=>id==='bima-anniversary-film'?original:getFile(id);
  prepared.draw=async(time,target)=>{
   signal?.throwIfAborted();
   if(time<durationSeconds){await renderer.draw(time,{exporting:true,signal});target.getContext('2d',{alpha:false}).drawImage(canvas,0,0);}
   else await draw(time-durationSeconds,target);
  };
  prepared.dispose=()=>{renderer.destroy();canvas.width=canvas.height=0;dispose();};
  return prepared;
 }catch(error){renderer?.destroy();dispose();throw error;}
}
