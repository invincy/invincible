import {createServer} from 'node:http';
import {readFile,mkdtemp,rm,open,stat} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {chromium} from 'playwright';
import {spawnStreamingEncoder,muxVideoWithAudio,fetchPublicHttpsBytes} from '@hyperframes/engine';
const exec=promisify(execFile),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime=file=>/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.ttf')?'font/ttf':file.endsWith('.woff2')?'font/woff2':/\.(json|geojson)$/.test(file)?'application/json':file.endsWith('.png')?'image/png':/\.jpe?g$/.test(file)?'image/jpeg':'application/octet-stream';
export async function renderVideo(snapshot,{loadMedia,onProgress=async()=>{},signal=AbortSignal.timeout(27*60*1000),outputDir}={}){
 const scratch=await mkdtemp(path.join(tmpdir(),'invincible-render-')),cache=new Map();let browser,encoder,page,origin;
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost'),route=decodeURIComponent(url.pathname);
   if(route==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><meta charset="utf-8"><style>body{margin:0}canvas{display:block}</style><canvas></canvas><script type="module" src="/cloud-render/frame.js"></script></html>');return;}
   if(route.startsWith('/_media/')){
    const id=route.slice(8);if(!/^cloud-[a-f0-9]{64}$/.test(id))throw Error('Invalid media.');
    if(!cache.has(id))cache.set(id,Promise.resolve().then(()=>loadMedia(id)));const {bytes,mimeType}=await cache.get(id);res.setHeader('Content-Type',mimeType);res.end(bytes);return;
   }
   // Never expose configuration, credentials, node_modules, dotfiles or server code.
   if(!(route.startsWith('/creator/')||route==='/cloud-render/frame.js')||route.split('/').some(p=>p.startsWith('.')))throw Error('Unavailable file.');
   const file=path.resolve(root,'.'+route);if(!file.startsWith(root+path.sep))throw Error('Unavailable file.');
   res.setHeader('Content-Type',mime(file));res.end(await readFile(file));
  }catch{res.statusCode=404;res.end('Not found');}
 });
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  page=await browser.newPage();page.setDefaultTimeout(120000);
  let networkError='';
  await page.route('**/*',async route=>{
   const request=route.request(),url=request.url();
   if(new URL(url).origin===origin)return route.continue();
   if(url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   try{
    if(['script','document','stylesheet','websocket'].includes(request.resourceType()))throw Error('External executable content is not permitted.');
    // HyperFrames validates every redirect and DNS target; browsers never reach metadata/private networks.
    const body=await fetchPublicHttpsBytes(url,{maxBytes:25*1024*1024,timeoutMs:30000,signal});
    await route.fulfill({status:200,body:Buffer.from(body),headers:{'Access-Control-Allow-Origin':'*','Content-Type':mime(new URL(url).pathname)}});
   }catch{networkError='A remote map or media resource could not be loaded. Restore it or upload it to the private library.';await route.abort();}
  });
  await page.goto(origin);await page.waitForFunction(()=>Boolean(window.studioCloud));
  const info=await page.evaluate(input=>window.studioCloud.init(input),snapshot);
  if(networkError)throw Error(networkError);
  const silent=path.join(outputDir||scratch,'silent.mp4'),output=path.join(outputDir||scratch,'video.mp4');
  encoder=await spawnStreamingEncoder(silent,{fps:{num:30,den:1},width:info.width,height:info.height,codec:'h264',preset:'fast',quality:20,pixelFormat:'yuv420p',imageFormat:'png',softwareEncoderThreads:2},signal);
  for(let frame=0;frame<info.frames;frame++){
   signal.throwIfAborted();const png=await page.evaluate(t=>window.studioCloud.frame(t),frame/30);if(networkError)throw Error(networkError);
   if(!await encoder.writeFrame(Buffer.from(png,'base64')))throw Error(encoder.getExitError()||'Video encoding stopped.');
   if(frame%30===0)await onProgress(.9*(frame+1)/info.frames);
  }
  const encoded=await encoder.close();encoder=null;if(!encoded.success)throw Error(encoded.error||'Video encoding failed.');
  if(info.channels){
   const pcm=path.join(scratch,'audio.f32'),handle=await open(pcm,'w');
   try{const samples=Math.ceil(info.duration*48000);for(let at=0;at<samples;at+=16384){signal.throwIfAborted();const data=await page.evaluate(({at,length})=>window.studioCloud.audio(at,length),{at,length:Math.min(16384,samples-at)});await handle.write(Buffer.from(data,'base64'));}}finally{await handle.close();}
   const wav=path.join(scratch,'audio.wav');await exec('ffmpeg',['-y','-v','error','-f','f32le','-ar','48000','-ac',String(info.channels),'-i',pcm,wav],{signal});
   const muxed=await muxVideoWithAudio(silent,wav,output,signal);if(!muxed.success)throw Error(muxed.error||'Audio mux failed.');
  }else{const {rename}=await import('node:fs/promises');await rename(silent,output);}
  const probe=JSON.parse((await exec('ffprobe',['-v','error','-show_streams','-show_format','-of','json',output],{signal})).stdout),video=probe.streams.find(s=>s.codec_type==='video');
  if(video?.codec_name!=='h264'||video.width!==info.width||video.height!==info.height||Math.abs(Number(probe.format.duration)-info.duration)>.1)throw Error('Encoded video dimensions or duration are incorrect.');
  if(info.channels&&!probe.streams.some(s=>s.codec_type==='audio'&&s.codec_name==='aac'))throw Error('The rendered narration is missing.');
  await exec('ffmpeg',['-v','error','-i',output,'-f','null','-'],{signal});await onProgress(.99);
  return{path:output,info,bytes:(await stat(output)).size,cleanup:()=>rm(scratch,{recursive:true,force:true})};
 }catch(error){await rm(scratch,{recursive:true,force:true});throw error;}
 finally{if(encoder)await encoder.close().catch(()=>{});await browser?.close();await new Promise(resolve=>server.close(resolve));}
}
