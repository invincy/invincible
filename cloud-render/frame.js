// Internal worker mount: the actual Studio compositor and mixer, without editor UI.
import {validateManifest,validateBrand,compileTimeline,exportDimensions} from '../creator/video-studio/model.js?v=2026120607';
import {createStudioRenderer} from '../creator/video-studio/adapters.js?v=2026120607';
import {decodeVoiceover,loadAudioTracks,mixAudioChunk,audioChunk} from '../creator/video-studio/audio.js?v=2026112201';
const canvas=document.querySelector('canvas');
let renderer,timeline,audio,tracks,manifest;
const getFile=async id=>{const r=await fetch('/_media/'+encodeURIComponent(id));if(!r.ok)throw Error('Missing private media: '+id);return r.blob();};
window.studioCloud={
 async init(snapshot){
  const mapAssets=structuredClone(snapshot.mapAssets||[]);
  // Private files are served from this job's loopback server, never signed into HTML.
  const resolve=value=>{if(!value||typeof value!=='object')return;for(const item of Object.values(value))resolve(item);if(value.cloudAssetId){value.url='/_media/'+encodeURIComponent(value.cloudAssetId);delete value.cloudAssetId;}};
  const input=structuredClone(snapshot.manifest);resolve(mapAssets);resolve(input);
  manifest=validateManifest(input,{mapAssets});
  const brand=snapshot.brands.find(b=>b.id===manifest.brandPresetId);if(!brand)throw Error('Brand profile is missing.');
  validateBrand(brand,new Set(manifest.assets.filter(a=>a.kind!=='glb').map(a=>a.id)));
  audio=manifest.audio?await decodeVoiceover(await getFile(manifest.audio.fileId)):null;
  timeline=compileTimeline(manifest,brand,audio?.duration||0);
  tracks=await loadAudioTracks({...manifest,audioClips:timeline.audioClips,scenes:[]},getFile);
  if(audio&&tracks.length)throw Error('This legacy draft mixes two narration formats. Convert it to the current Studio audio timeline before cloud export.');
  Object.assign(canvas,exportDimensions(manifest.aspectRatio));
  renderer=await createStudioRenderer(canvas,manifest,timeline,brand,{getFile,mapAssets});
  await renderer.draw(0,{exporting:true});
  if(renderer.missingAssets.length)throw Error('Missing visual media. Restore the originals before rendering.');
  return{...exportDimensions(manifest.aspectRatio),duration:timeline.duration,frames:Math.ceil(timeline.duration*30-1e-7),channels:audio?audio.numberOfChannels:Math.max(0,...tracks.map(t=>t.buffer.numberOfChannels))};
 },
 async frame(time){await renderer.draw(time,{exporting:true});return canvas.toDataURL('image/png').split(',')[1];},
 audio(at,length){const chunk=audio?audioChunk(audio,timeline.audioStart,manifest.audio.gain??1,at,length):mixAudioChunk(tracks,at,length);const interleaved=new Float32Array(length*chunk.channels);for(let i=0;i<length;i++)for(let c=0;c<chunk.channels;c++)interleaved[i*chunk.channels+c]=chunk.data[c*length+i];const bytes=new Uint8Array(interleaved.buffer);let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary);},
 destroy(){renderer?.destroy();}
};
