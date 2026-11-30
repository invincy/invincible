import {createPresentationPainter} from '../../creator/video-studio/presentation-layout.js';
import {decodeVoiceover} from '../../creator/video-studio/audio.js?v=2026112201';
import {checkStudioEncoding,encodeStudioVideo} from '../../creator/video-studio/export.js';
import {validateManifest,validateBrand,compileTimeline,PRESETS} from '../../creator/video-studio/model.js?v=2026112204';

export async function preparePresentationVideo({title,result,url,recordings},{signal,onStatus=()=>{},requireEncoding=true}={}){
 signal?.throwIfAborted();
 if(requireEncoding){let capability;try{capability=await checkStudioEncoding({width:1080,height:1920,channels:2});}catch(e){throw Error(e.message+' Try current Chrome or Edge on a computer.');}if(capability.audioCodec!=='aac')throw Error('Compatible AAC sound is unavailable. Use current Chrome or Edge on a computer.');}
 signal?.throwIfAborted();
 const frame=document.createElement('iframe');frame.title=title+' export composition';frame.setAttribute('aria-hidden','true');frame.inert=true;Object.assign(frame.style,{position:'fixed',left:'-10000px',top:'0',width:'390px',height:'844px',border:'0',pointerEvents:'none'});
 let painter;
 const dispose=()=>{signal?.removeEventListener('abort',abort);painter?.destroy();try{frame.contentWindow?.LICPresentationComposition?.stop();}catch{}frame.remove();};
 const abort=()=>dispose();signal?.addEventListener('abort',abort,{once:true});
 try{
  onStatus('Preparing your presentation…');
  await new Promise((resolve,reject)=>{const abort=()=>{dispose();reject(signal.reason||new DOMException('Cancelled','AbortError'));};signal?.addEventListener('abort',abort,{once:true});frame.onload=()=>{signal?.removeEventListener('abort',abort);resolve();};frame.onerror=()=>reject(Error('Presentation could not load.'));frame.src=url;document.body.append(frame);});signal?.throwIfAborted();
  const doc=frame.contentDocument,bridge=frame.contentWindow.LICPresentationComposition;if(!bridge)throw Error('The presentation composition bridge is unavailable. Refresh and retry.');
  for(const img of doc.querySelectorAll('img')){img.loading='eager';if(img.srcset)img.removeAttribute('srcset');}
  await doc.fonts.ready;await Promise.all([...doc.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));signal?.throwIfAborted();
  const rect=bridge.root.getBoundingClientRect(),width=1080,height=Math.round(width*rect.height/rect.width/2)*2;
  if(requireEncoding){let encoding;try{encoding=await checkStudioEncoding({width,height,channels:2});}catch(e){throw Error(e.message+' Try current Chrome or Edge on a computer.');}if(encoding.audioCodec!=='aac')throw Error('Compatible AAC sound is unavailable. Use current Chrome or Edge on a computer.');}
  const files=new Map(),audioTracks=[],audioClips=[],scenes=[];let at=0;
  for(const recording of recordings){signal?.throwIfAborted();onStatus('Preparing '+recording.name+'…');const response=await fetch(recording.url,{signal});if(!response.ok)throw Error('Recording could not load: '+recording.name);const file=await response.blob();files.set(recording.id,file);const buffer=await decodeVoiceover(file),durationSeconds=buffer.duration;
   const clip={id:'voice-'+recording.id,fileId:recording.id,name:recording.name,role:'voiceover',startSeconds:at,trimStart:0,durationSeconds,gain:1,fadeIn:0,fadeOut:0};audioClips.push(clip);audioTracks.push({...clip,buffer});scenes.push({id:recording.id,name:recording.name,startSeconds:at,durationSeconds,engineType:'graphic',engineData:{background:'#020b1c',backgroundStyle:'plain'},overlays:[],transition:{type:'cut',durationSeconds:0}});at+=durationSeconds;
  }
  const manifest=validateManifest({schemaVersion:2,title,aspectRatio:'9:16',fps:30,brandPresetId:'lic',scenes,assets:[],audioClips,introEnabled:false,outroEnabled:false});const brand=validateBrand(PRESETS.find(b=>b.id==='lic')),timeline=compileTimeline(manifest,brand);
  painter=await createPresentationPainter(bridge.root,{exclude:el=>el.matches('.stage-footer,#sceneTwoDialogueBtn,#sceneTwoNextBtn,#journeyControls,#boosterControls,#revealCtaIntro,.lic-share-trigger,.nav-btn,.story-mode-toggle,.inspector-fab,#policyCalculatorLink')});
  let active=-1,lastLocal=-1;
  async function draw(time,canvas){signal?.throwIfAborted();let index=timeline.scenes.findIndex(s=>time>=s.startSeconds&&time<s.startSeconds+s.durationSeconds);if(index<0)index=timeline.scenes.length-1;const scene=timeline.scenes[index],recording=recordings[index];
   const local=Math.min(scene.durationSeconds,time-scene.startSeconds);if(active!==index||local<lastLocal){bridge.setScene(recording.page,recording.step??-1);bridge.root.getBoundingClientRect();await new Promise(r=>setTimeout(r,0));active=index;}
   lastLocal=local;bridge.seek(local,scene.durationSeconds);await painter.draw(canvas);
  }
  return {result,manifest,brand,timeline,audioTracks,width,height,frame,draw,dispose,getFile:async id=>files.get(id)};
 }catch(error){dispose();throw error;}
}
export async function exportPresentationVideo(prepared,{signal,onProgress=()=>{}}={}){
 let source,canvas;
 try{
  signal?.throwIfAborted();
  const capability=await checkStudioEncoding({width:prepared.width,height:prepared.height,channels:Math.max(...prepared.audioTracks.map(t=>t.buffer.numberOfChannels))});if(capability.audioCodec!=='aac')throw Error('Compatible AAC sound is unavailable. Use current Chrome or Edge on a computer.');
  source=prepared.frame.contentDocument.createElement('canvas');canvas=document.createElement('canvas');source.width=canvas.width=prepared.width;source.height=canvas.height=prepared.height;const ctx=canvas.getContext('2d',{alpha:false});
  return await encodeStudioVideo({canvas,timeline:prepared.timeline,audioTracks:prepared.audioTracks,drawFrame:async t=>{await prepared.draw(t,source);ctx.drawImage(source,0,0);},signal,onProgress});
 }finally{prepared.dispose();if(source)source.width=source.height=0;if(canvas)canvas.width=canvas.height=0;}
}
