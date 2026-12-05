import {audioChunk,mixAudioChunk} from './audio.js?v=2026112201';
export function sceneExportWindow(timeline,sceneId,audioTracks=[],sceneCount=1){
 const index=timeline.scenes.findIndex(s=>s.id===sceneId),scene=timeline.scenes[index];if(!scene)throw Error('Choose an existing scene to export.');
 if(!Number.isInteger(sceneCount)||sceneCount<1||index+sceneCount>timeline.scenes.length)throw Error('Choose a scene with enough following scenes to export.');
 const last=timeline.scenes[index+sceneCount-1],duration=last.startSeconds+last.durationSeconds-scene.startSeconds;
 const startSeconds=scene.startSeconds;
 return {startSeconds,timeline:{...timeline,duration,audioStart:timeline.audioStart-startSeconds},audioTracks:audioTracks.map(t=>({...t,startSeconds:t.startSeconds-startSeconds}))};
}
export function studioVideoBitrate({width,height,duration,maxBytes,channels=0}){
 const normal=width*height*30*.18;
 if(maxBytes===undefined)return normal;
 if(!Number.isFinite(maxBytes)||maxBytes<=0||!Number.isFinite(duration)||duration<=0)throw Error('Choose a positive export size and duration.');
 // Reserve audio, container overhead and room for the encoder's rate variation.
 const budget=(maxBytes*8*.80/duration)-(channels?128000:0);
 if(budget<500000)throw Error('This size is too small for the video duration.');
 return Math.min(normal,Math.floor(budget));
}
export async function checkStudioEncoding({width,height,channels=0,duration,maxBytes}){
 if(!globalThis.VideoEncoder)throw Error('MP4 export needs WebCodecs in current Chrome or Edge.');
 const {canEncodeVideo,canEncodeAudio}=await import('../vendor/studio-video.mjs');
 const bitrate=studioVideoBitrate({width,height,channels,duration,maxBytes});
 if(!await canEncodeVideo('avc',{width,height,bitrate}))throw Error('H.264 export at 1080p is unavailable in this browser.');
 if(!channels)return {bitrate,audioCodec:null};
 if(!globalThis.AudioEncoder)throw Error('MP4 audio encoding is unavailable. Use current Chrome or Edge.');
 const config={sampleRate:48000,numberOfChannels:channels,bitrate:128000};
 for(const codec of ['aac','opus'])if(await canEncodeAudio(codec,config))return {bitrate,audioCodec:codec};
 throw Error('AAC and Opus audio encoders are unavailable. Use current Chrome or Edge.');
}
// Dedicated audio-inclusive path; the existing Map Editor exporter stays unchanged.
export async function encodeStudioVideo({canvas,timeline,drawFrame,audioBuffer,audioTracks=[],audioGain=1,maxBytes,onProgress=()=>{},onAudioCodec=()=>{},signal}){
 if(!Number.isFinite(timeline.duration)||timeline.duration<=0||timeline.duration>600)throw Error('Use a video from one frame to ten minutes.');
 const channels=audioBuffer?Math.min(2,audioBuffer.numberOfChannels):Math.max(0,...audioTracks.map(t=>t.buffer.numberOfChannels));
 const {bitrate,audioCodec}=await checkStudioEncoding({width:canvas.width,height:canvas.height,channels,duration:timeline.duration,maxBytes});
 const {Output,Mp4OutputFormat,BufferTarget,CanvasSource,AudioSampleSource,AudioSample}=await import('../vendor/studio-video.mjs');
 if(audioCodec)onAudioCodec(audioCodec);
 const output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()});
 const video=new CanvasSource(canvas,{codec:'avc',bitrate});output.addVideoTrack(video,{frameRate:30});
 const audio=audioCodec?new AudioSampleSource({codec:audioCodec,bitrate:128000}):null;if(audio)output.addAudioTrack(audio);
 const frames=Math.ceil(timeline.duration*30-1e-7);let audioAt=0;const rate=48000,samples=Math.ceil(timeline.duration*rate);
 try{
  signal?.throwIfAborted();await output.start();
  for(let frame=0;frame<frames;frame++){
   signal?.throwIfAborted();await drawFrame(frame/30,signal);signal?.throwIfAborted();await video.add(frame/30,Math.min(1/30,timeline.duration-frame/30),{keyFrame:frame%60===0});
   // Interleave audio and video so encoded queues stay bounded during long renders.
   while(audio&&audioAt<Math.min(samples,Math.ceil((frame+1)/30*rate))){
    const length=Math.min(1024,samples-audioAt),{data,channels}=audioBuffer?audioChunk(audioBuffer,timeline.audioStart,audioGain,audioAt,length,rate):mixAudioChunk(audioTracks,audioAt,length,rate);
    const sample=new AudioSample({format:'f32-planar',sampleRate:rate,numberOfChannels:channels,data,timestamp:audioAt/rate});
    try{await audio.add(sample);}finally{sample.close();}audioAt+=length;signal?.throwIfAborted();
   }
   onProgress({frame:frame+1,frames,progress:(frame+1)/frames});
  }
  video.close();audio?.close();await output.finalize();return new Blob([output.target.buffer],{type:'video/mp4'});
 }catch(error){await output.cancel();throw error;}
}
