// Reuse the Creator Studio compositor, measured recordings and native MP4 encoder.
import {validateManifest,validateBrand,compileTimeline,PRESETS} from '../../creator/video-studio/model.js?v=2026112204';
import {decodeVoiceover} from '../../creator/video-studio/audio.js?v=2026112201';
import {checkStudioEncoding} from '../../creator/video-studio/export.js';

const text=(id,value,x,y,width,fontSize=36,color='#ffffff')=>({id,type:'text',text:value,x,y,width,height:.1,fontSize,color,fontFamily:'system-ui',textAlign:'left'});
export async function prepareRecordedSlides({result:r,title,slides,artwork,profile,terms},{signal,onStatus=()=>{}}={}) {
 const files=new Map(),assets=[],audioClips=[],audioTracks=[],scenes=[],titles=slides.map(s=>s.title);
 let encoding;
 try{encoding=await checkStudioEncoding({width:1080,height:1920,channels:2});}
 catch(error){throw Error(error.message+' Try current Chrome or Edge on a computer, or share the interactive link.');}
 if(encoding.audioCodec!=='aac')throw Error('This browser cannot create an MP4 with compatible AAC sound. Try current Chrome or Edge on a computer.');
 async function file(id,path){const response=await fetch(path,{signal});if(!response.ok)throw Error('Video asset could not load: '+path);const blob=await response.blob();files.set(id,blob);return blob;}
 for(const [id,path] of Object.entries(artwork)){await file(id,path);assets.push({id,name:id,fileId:id});}
 let at=0;
 for(let step=0;step<slides.length;step++){
  signal?.throwIfAborted();onStatus(`Preparing recording ${step+1} / ${slides.length}…`);
  const slide=slides[step],group=slides.filter(s=>(s.section||'benefits')===(slide.section||'benefits')),groupStep=group.indexOf(slide),groupTitles=group.map(s=>s.title);
  let advisorId='advisor';if(slide.advisor){advisorId='advisor-'+slide.id;await file(advisorId,slide.advisor);assets.push({id:advisorId,name:slide.title+' artwork',fileId:advisorId});}
  const audioId='voice-'+slide.id,buffer=await decodeVoiceover(await file(audioId,slide.audio));
  signal?.throwIfAborted();
  const durationSeconds=buffer.duration,clip={id:audioId,fileId:audioId,name:titles[step],role:'voiceover',startSeconds:at,trimStart:0,durationSeconds,gain:1,fadeIn:0,fadeOut:0};
  audioClips.push(clip);audioTracks.push({...clip,buffer});
  const graphId='visual-'+slide.id;files.set(graphId,slide.visual instanceof Blob?slide.visual:await file(graphId,slide.visual));assets.push({id:graphId,name:slide.title+' visual',fileId:graphId});
  const layers=[{id:'logo',type:'image',assetId:'logo',x:.12,y:.055,width:.15,height:.05},text('brand',title,.58,.055,.67,40,'#f4d477'),text('title',slide.section==='opening'?'Growth के साथ Stability':'How '+title+' Works',.5,.13,.88,54),{id:'advisor',type:'image',assetId:advisorId,x:.74,y:.355,width:.48,height:.37}];
  groupTitles.slice(Math.max(0,groupStep-4),Math.max(0,groupStep-4)+5).forEach((title,j)=>{const i=j+Math.max(0,groupStep-4);layers.push({id:'card-'+i,type:'rectangle',x:.295,y:.235+j*.058,width:.49,height:.048,color:i===groupStep?'#183b55':'#091d32'},text('stage-'+i,`${i+1}  ${title}`,.3,.235+j*.058,.45,27,i===groupStep?'#ffe39a':'#b6c8d7'));});
  layers.push(text('amount',slide.amount,.5,.575,.88,45,'#ffe39a'),{id:'graph',type:'image',assetId:graphId,x:.5,y:.77,width:.94,height:.255,keyframes:[{timeSeconds:0,opacity:0},{timeSeconds:Math.min(.45,durationSeconds),opacity:1}]},text('profile',profile,.5,.935,.88,26,'#b6c8d7'),text('terms',slide.terms||terms,.5,.975,.88,21,'#b6c8d7'));
  scenes.push({id:slide.id,name:titles[step],startSeconds:at,durationSeconds,engineType:'graphic',engineData:{background:'#06182c',backgroundStyle:'plain'},overlays:layers,transition:{type:'cut',durationSeconds:0}});
  at+=durationSeconds;
 }
 const manifest=validateManifest({schemaVersion:2,title:title+' benefit journey',aspectRatio:'9:16',fps:30,brandPresetId:'lic',scenes,assets,audioClips,introEnabled:false,outroEnabled:false});
 const brand=validateBrand(PRESETS.find(b=>b.id==='lic')),timeline=compileTimeline(manifest,brand);
 return {result:r,manifest,brand,timeline,audioTracks,getFile:async id=>files.get(id)};
}
