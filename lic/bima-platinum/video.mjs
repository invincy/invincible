// Reuse the Creator Studio compositor, measured recordings and native MP4 encoder.
import {validateManifest,validateBrand,compileTimeline,PRESETS} from '../../creator/video-studio/model.js?v=2026112204';
import {decodeVoiceover} from '../../creator/video-studio/audio.js?v=2026112201';
import {createStudioRenderer} from '../../creator/video-studio/adapters.js?v=2026112204';
import {checkStudioEncoding,encodeStudioVideo} from '../../creator/video-studio/export.js';

const titles=['Premium Paying Period','Guaranteed Additions','Regular Income Starts','70% Booster','Maturity'];
const ids=['premium','additions','income','booster','maturity'];
const money=n=>globalThis.BimaPlatinumBenefits.money(n);
const base=new URL('./',import.meta.url);
const text=(id,value,x,y,width,fontSize=36,color='#ffffff')=>({id,type:'text',text:value,x,y,width,height:.1,fontSize,color,fontFamily:'system-ui',textAlign:'left'});
export async function preparePlanVideo(profile,{signal,onStatus=()=>{}}={}) {
 const r=globalThis.BimaPlatinumBenefits.calculate(profile),files=new Map(),assets=[],audioClips=[],audioTracks=[],scenes=[];
 let encoding;
 try{encoding=await checkStudioEncoding({width:1080,height:1920,channels:2});}
 catch(error){throw Error(error.message+' Try current Chrome or Edge on a computer, or share the interactive link.');}
 if(encoding.audioCodec!=='aac')throw Error('This browser cannot create an MP4 with compatible AAC sound. Try current Chrome or Edge on a computer.');
 async function file(id,path){const response=await fetch(new URL(path,base),{signal});if(!response.ok)throw Error('Video asset could not load: '+path);const blob=await response.blob();files.set(id,blob);return blob;}
 for(const [id,path] of [['advisor','assets/advisor-anniversary.webp'],['logo','assets/lic-logo.svg']]){await file(id,path);assets.push({id,name:id,fileId:id});}
 const details=[`${money(r.installment)} / ${r.period}\n${r.ppt} years तक premium`,`${money(r.ga)} additions\nPremium period में जुड़ेंगे`,`${money(r.regular)} / year\nYear ${r.ppt} end से ${r.term-1}`,`${money(r.booster)}\nYear ${r.boosterYear} end पर`,`${money(r.maturity)}\nYear ${r.term} पर`];
 let at=0;
 for(let step=0;step<5;step++){
  signal?.throwIfAborted();onStatus(`Preparing recording ${step+1} / 5…`);
  const audioId='voice-'+ids[step],buffer=await decodeVoiceover(await file(audioId,`assets/audio/page6-step${step+1}.mp3`));
  signal?.throwIfAborted();
  const durationSeconds=buffer.duration,clip={id:audioId,fileId:audioId,name:titles[step],role:'voiceover',startSeconds:at,trimStart:0,durationSeconds,gain:1,fadeIn:0,fadeOut:0};
  audioClips.push(clip);audioTracks.push({...clip,buffer});
  const root=document.createElement('div');
  globalThis.renderBimaFinancialJourney(root,{step,ppt:r.ppt,premium:r.annualPremium,age:r.age,boosterYear:r.boosterYear,baseSA:r.bsa,term:r.term,ga:r.ga,installment:r.installment,period:r.period});
  const svg=root.querySelector('svg');svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','1200');svg.setAttribute('height','518');
  const graphId='graph-'+ids[step];files.set(graphId,new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));assets.push({id:graphId,name:titles[step]+' graph',fileId:graphId});
  const layers=[{id:'logo',type:'image',assetId:'logo',x:.12,y:.055,width:.15,height:.05},text('brand','Bima Platinum',.58,.055,.67,40,'#f4d477'),text('title','How Bima Platinum Works',.5,.13,.88,54),{id:'advisor',type:'image',assetId:'advisor',x:.74,y:.355,width:.48,height:.37}];
  titles.forEach((title,i)=>{layers.push({id:'card-'+i,type:'rectangle',x:.295,y:.235+i*.058,width:.49,height:.048,color:i===step?'#183b55':'#091d32'},text('stage-'+i,`${i+1}  ${title}`,.3,.235+i*.058,.45,27,i===step?'#ffe39a':'#b6c8d7'));});
  layers.push(text('amount',details[step],.5,.575,.88,45,'#ffe39a'),{id:'graph',type:'image',assetId:graphId,x:.5,y:.77,width:.94,height:.255,keyframes:[{timeSeconds:0,opacity:0},{timeSeconds:Math.min(.45,durationSeconds),opacity:1}]},text('profile',`Age ${r.age} · Cover ${money(r.bsa)} · ${r.ppt}-pay / ${r.term} years`,.5,.935,.88,26,'#b6c8d7'),text('terms','Illustration · all premiums paid · base plan only\nSymbolic journey; not an investment account balance',.5,.975,.88,21,'#b6c8d7'));
  scenes.push({id:'bima-'+ids[step],name:titles[step],startSeconds:at,durationSeconds,engineType:'graphic',engineData:{background:'#06182c',backgroundStyle:'plain'},overlays:layers,transition:{type:'cut',durationSeconds:0}});
  at+=durationSeconds;
 }
 const manifest=validateManifest({schemaVersion:2,title:'Bima Platinum benefit journey',aspectRatio:'9:16',fps:30,brandPresetId:'lic',scenes,assets,audioClips,introEnabled:false,outroEnabled:false});
 const brand=validateBrand(PRESETS.find(b=>b.id==='lic')),timeline=compileTimeline(manifest,brand);
 return {result:r,manifest,brand,timeline,audioTracks,getFile:async id=>files.get(id)};
}
export async function exportPlanVideo(prepared,{signal,onProgress=()=>{}}={}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const renderer=await createStudioRenderer(canvas,prepared.manifest,prepared.timeline,prepared.brand,{getFile:prepared.getFile,signal});
 try{return await encodeStudioVideo({canvas,timeline:prepared.timeline,audioTracks:prepared.audioTracks,drawFrame:time=>renderer.draw(time,{exporting:true,signal}),signal,onProgress});}
 finally{renderer.destroy();canvas.width=canvas.height=0;}
}
