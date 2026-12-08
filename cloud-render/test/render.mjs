import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {emptyVideo,PRESETS} from '../../creator/video-studio/model.js';
import {renderVideo} from '../render.mjs';
// CPU-only proof through the actual native renderer, original mixer, HyperFrames
// streaming encoder and FFmpeg. No production projects or cloud credentials.
function wav(){const rate=48000,length=rate,bytes=Buffer.alloc(44+length*2);bytes.write('RIFF');bytes.writeUInt32LE(bytes.length-8,4);bytes.write('WAVEfmt ',8);bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*2,28);bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);bytes.write('data',36);bytes.writeUInt32LE(length*2,40);for(let i=0;i<length;i++)bytes.writeInt16LE(Math.round(Math.sin(i*440*2*Math.PI/rate)*12000),44+i*2);return bytes;}
test('real cloud worker exports moving Full HD portrait graphics and landscape native maps with AAC audio',async()=>{
 const outputRoot=path.resolve(import.meta.dirname,'../../.test-output/cloud-render');await mkdir(outputRoot,{recursive:true});
 const bytes=wav(),id='cloud-'+createHash('sha256').update(bytes).digest('hex');
 for(const aspectRatio of ['9:16','16:9']){
  const graphic={id:'visual',startSeconds:0,durationSeconds:1,engineType:'graphic',engineData:{},overlays:[{id:'motion',type:'circle',color:'#00ccff',width:.1,height:.1,x:.2,y:.5,keyframes:[{timeSeconds:0,x:.2},{timeSeconds:1,x:.8}]},{id:'languages',type:'text',text:'Income · આવક · आय · ₹',x:.5,y:.2,fontSize:48}]};
  const map={...graphic,engineType:'map',overlays:[],engineData:{geometryReviewed:true,animation:{format:'invincible-map-animation',version:1,duration:1,aspectRatio,basemap:'physical',terrain:false,camera:[{time:0,center:[72,28],zoom:4,pitch:0,bearing:0},{time:1,center:[78,31],zoom:5,pitch:0,bearing:0}],layers:[{id:'route',type:'route',name:'Illustrative test route',start:0,end:1,coordinates:[[72,28],[78,31]],color:'#edc46a'}]}}};
  const manifest={...emptyVideo(),schemaVersion:2,aspectRatio,mapSources:[],audioClips:[{id:'narration',fileId:id,name:'fixture.wav',role:'voiceover',startSeconds:0,trimStart:0,durationSeconds:1,gain:1,fadeIn:.05,fadeOut:.1},{id:'bed',fileId:id,name:'fixture.wav',role:'music',startSeconds:.2,trimStart:0,durationSeconds:.5,gain:.1,fadeIn:.05,fadeOut:.05}],scenes:[aspectRatio==='16:9'?map:graphic]};
  const directory=await mkdtemp(path.join(outputRoot,aspectRatio==='16:9'?'landscape-':'portrait-'));let reads=0;
  const result=await renderVideo({manifest,brands:PRESETS,mapAssets:[]},{outputDir:directory,loadMedia:async requested=>{assert.equal(requested,id);reads++;return{bytes,mimeType:'audio/wav'};}});
  try{
   assert.equal(result.info.width,aspectRatio==='16:9'?1920:1080);assert.equal(result.info.height,aspectRatio==='16:9'?1080:1920);assert.equal(result.info.channels,1);assert.equal(reads,1,'identical media reused');
   const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',result.path]));assert.equal(probe.streams.find(s=>s.codec_type==='audio').codec_name,'aac');
   const frames=execFileSync('ffmpeg',['-v','error','-i',result.path,'-map','0:v','-f','framemd5','-'],{maxBuffer:1024*1024}).toString().split('\n').filter(line=>line&&!line.startsWith('#'));assert.ok(new Set(frames.map(line=>line.split(',').at(-1).trim())).size>5,'encoded video contains moving frames');
   const pcm=execFileSync('ffmpeg',['-v','error','-i',result.path,'-map','0:a','-f','s16le','-'],{maxBuffer:2*1024*1024});assert.ok(pcm.some(byte=>byte!==0),'audio is nonzero');
   execFileSync('ffmpeg',['-y','-v','error','-ss','0.5','-i',result.path,'-frames:v','1',path.join(directory,'frame.png')]);
   console.log(JSON.stringify({path:result.path,...result.info,bytes:result.bytes}));
  }finally{await result.cleanup();}
 }
});
test('missing originals fail rather than producing a silent successful export',async()=>{
 const id='cloud-'+'a'.repeat(64),manifest={...emptyVideo(),schemaVersion:2,mapSources:[],scenes:[{id:'one',startSeconds:0,durationSeconds:1,engineType:'graphic',engineData:{},overlays:[]}],audioClips:[{id:'voice',fileId:id,name:'missing.wav',role:'voiceover',startSeconds:0,trimStart:0,durationSeconds:1,gain:1,fadeIn:0,fadeOut:0}]};
 await assert.rejects(()=>renderVideo({manifest,brands:PRESETS,mapAssets:[]},{loadMedia:async()=>{throw Error('Unavailable');}}),/Missing recording|could not|Missing private media|Sound|404/i);
});
