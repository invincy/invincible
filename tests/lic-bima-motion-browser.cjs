const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd(),out='.test-output/lic-bima-motion';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
 const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
 const headers={'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4','.svg':'image/svg+xml','.webp':'image/webp','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':end-start+1};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--autoplay-policy=no-user-gesture-required']});
 const inputs='view=shared&age=35&ppt=12&term=25&bsa=1000000&mode=yearly&channel=agent&existing=false';
 try{
  for(const scenario of ['business','anniversary']){
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
   await page.addInitScript(()=>{const RealAudio=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
   await page.goto(base+'/lic/bima-platinum/index.html?'+inputs+'&scenario='+scenario);
   await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
   assert.equal(await page.locator('#stageContainer').getAttribute('data-motion-engine'),'hyperframes-gsap');
   if(scenario==='anniversary')await page.click('#anniversaryContinue');
   else{await page.click('#storyModeToggleOne');await page.click('#ctaForwardBtn');await page.click('#sceneTwoNextBtn');await page.click('#sceneTwoNextBtn');}
   await page.click('#sceneTwoNextBtn');await page.click('[data-journey-step="1"]');
   await page.waitForFunction(()=>Number.isFinite(window.testAudios.at(-1).duration)&&!window.testAudios.at(-1).paused);
   await page.evaluate(()=>{window.testAudios.at(-1).currentTime=1.8;});
   await page.waitForFunction(()=>Number(document.querySelector('#stageContainer').dataset.motionTime)>1.7);
   await page.click('#journeyPlayPause');
   const frozen=await page.locator('#stageContainer').getAttribute('data-motion-time');
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.equal(await page.locator('#stageContainer').getAttribute('data-motion-time'),frozen,'Pause freezes the same narration clock');
   assert.equal(await page.evaluate(()=>window.__timelines['bima-narrated-motion'].paused()),true,'HyperFrames seeks a paused GSAP timeline');
   await page.screenshot({path:`${out}/${scenario}-ga.png`});
   await page.click('[data-journey-step="2"]');
   await page.waitForFunction(()=>window.testAudios.at(-1).src.includes('income')||window.testAudios.at(-1).src.includes('step3'));
   await page.evaluate(()=>{window.testAudios.at(-1).currentTime=1.3;});await page.click('#journeyPlayPause');
   await page.screenshot({path:`${out}/${scenario}-income.png`});
   assert.equal(await page.locator('.motion-cash').count(),3);
   assert.equal(await page.locator('.journey-upper').evaluate(el=>el.scrollLeft),0,'Selecting a benefit must not shift the illustration or clip its labels sideways');
   await page.click('[data-journey-step="4"]');
   await page.waitForFunction(()=>Number.isFinite(window.testAudios.at(-1).duration)&&!window.testAudios.at(-1).paused);
   await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.05;});
   await page.waitForFunction(()=>document.querySelector('#planJourneyPage').dataset.complete==='true');
   assert.equal(await page.locator('.journey-financial-panel').evaluate(el=>getComputedStyle(el).opacity),'1','Completed maturity stays fully visible');
   assert.deepEqual(errors,[]);await page.close();console.log('PASS real HyperFrames/GSAP '+scenario+': media clock, pause, seek and money motion');
  }
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
  await page.goto(base+'/lic/bima-platinum/calculator.html?'+inputs+'&scenario=anniversary');
  const result=await page.evaluate(async()=>{
   const m=await import('./video.mjs?v=7');window.motionVideoModule=m;
   window.motionPrepared=await m.preparePlanVideo({age:35,ppt:12,term:25,bsa:1000000,mode:'yearly',channel:'agent',existing:false},{requireEncoding:false});
   const p=window.motionPrepared,scene=p.manifest.scenes.find(s=>s.id==='bima-additions');
   window.motionCanvas=document.createElement('canvas');const c=window.motionCanvas;c.width=p.width;c.height=p.height;
   await p.draw(scene.startSeconds+.2,c);const early=c.toDataURL();
   await p.draw(scene.startSeconds+1.8,c);const landed=c.toDataURL();
   await p.draw(scene.startSeconds+.2,c);const reversed=c.toDataURL();
   return{early,landed,reversed,width:p.width,height:p.height};
  });
  assert.equal(result.early,result.reversed,'Reverse seek renders the same native pixels');assert.notEqual(result.early,result.landed,'Motion changes the native frame');
  fs.writeFileSync(out+'/native-ga-early.png',Buffer.from(result.early.split(',')[1],'base64'));
  fs.writeFileSync(out+'/native-ga-landed.png',Buffer.from(result.landed.split(',')[1],'base64'));
  console.log('PASS deterministic native HyperFrames motion: forward/reverse pixel equality');
  for(const phase of ['due','grow','finish']){
   const images=await page.evaluate(async phase=>{
    const p=motionPrepared,scene=p.manifest.scenes.find(s=>s.id==='bima-booster-choice-'+phase),c=motionCanvas;
    await p.draw(scene.startSeconds+.2,c);const early=c.toDataURL();
    await p.draw(scene.startSeconds+scene.durationSeconds-.2,c);const landed=c.toDataURL();
    const doc=p.frame.contentDocument,root=doc.querySelector('#boosterPage'),chart=root.querySelector('.booster-chart').getBoundingClientRect(),stage=doc.querySelector('#stageContainer').getBoundingClientRect();
    const state={phase:root.dataset.phase,players:[...doc.querySelectorAll('audio')].filter(a=>!a.paused).length,chartBottom:chart.bottom,stageBottom:stage.bottom};
    await p.draw(scene.startSeconds+.2,c);return{early,landed,reversed:c.toDataURL(),state};
   },phase);
   assert.equal(images.state.phase,phase);assert.equal(images.early,images.reversed,'Booster reverse seek matches native pixels');
   assert.equal(images.state.players,0,'Export must not launch a second audio player');
   if(phase==='finish')assert.ok(images.state.chartBottom<=images.state.stageBottom+1,JSON.stringify(images.state));
   fs.writeFileSync(out+'/native-booster-'+phase+'.png',Buffer.from(images.landed.split(',')[1],'base64'));
  }
  console.log('PASS recorded Booster native phases: deterministic seek, silent export iframe and chart bounds');
  if(process.env.LIC_MOTION_EXPORT){
   // Linux Chrome may decode AAC but expose no AAC AudioEncoder. Validate with
   // the same HyperFrames streaming encoder/mixer path as cloud-render/render.mjs.
   const {spawnStreamingEncoder,muxVideoWithAudio}=await import('../cloud-render/node_modules/@hyperframes/engine/dist/index.js');
   const {execFileSync}=require('node:child_process');
   const {FFMPEG_PATH_ENV,FFPROBE_PATH_ENV}=await import('../cloud-render/node_modules/@hyperframes/parsers/dist/ffBinaries.js');
   process.env[FFMPEG_PATH_ENV]=execFileSync('which',['ffmpeg'],{encoding:'utf8'}).trim();
   process.env[FFPROBE_PATH_ENV]=execFileSync('which',['ffprobe'],{encoding:'utf8'}).trim();
   async function encodeNative(name,offset,duration){
    const info=await page.evaluate(()=>({width:motionPrepared.width,height:motionPrepared.height}));
    const silent=path.resolve(out,name+'-silent.mp4'),output=path.resolve(out,name+'.mp4');
    const signal=AbortSignal.timeout(20*60*1000);
    const encoder=await spawnStreamingEncoder(silent,{fps:{num:30,den:1},...info,codec:'h264',preset:'fast',quality:20,pixelFormat:'yuv420p',imageFormat:'png',softwareEncoderThreads:2},signal);
    try{
     const count=Math.ceil(duration*30-1e-7);
     for(let frame=0;frame<count;frame++){
      const png=await page.evaluate(async time=>{await motionPrepared.draw(time,motionCanvas);return motionCanvas.toDataURL('image/png').split(',')[1];},offset+frame/30);
      assert.ok(await encoder.writeFrame(Buffer.from(png,'base64')));
      if(frame%300===0)console.log(`${name}: ${frame}/${count} native frames`);
     }
     const encoded=await encoder.close();assert.equal(encoded.success,true,encoded.error);
     const pcm=path.resolve(out,name+'.f32'),handle=fs.openSync(pcm,'w');let channels;
     try{
      const samples=Math.ceil(duration*48000);
      for(let at=0;at<samples;at+=16384){
       const audio=await page.evaluate(async({at,length,offset})=>{
        const {mixAudioChunk}=await import('../../creator/video-studio/audio.js?v=2026112201');
        const tracks=motionPrepared.audioTracks.map(t=>({...t,startSeconds:t.startSeconds-offset}));
        const chunk=mixAudioChunk(tracks,at,length),interleaved=new Float32Array(length*chunk.channels);
        for(let i=0;i<length;i++)for(let c=0;c<chunk.channels;c++)interleaved[i*chunk.channels+c]=chunk.data[c*length+i];
        const bytes=new Uint8Array(interleaved.buffer);let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
        return{data:btoa(binary),channels:chunk.channels};
       },{at,length:Math.min(16384,samples-at),offset});
       channels=audio.channels;fs.writeSync(handle,Buffer.from(audio.data,'base64'));
      }
     }finally{fs.closeSync(handle);}
     const wav=path.resolve(out,name+'.wav');execFileSync('ffmpeg',['-y','-v','error','-f','f32le','-ar','48000','-ac',String(channels),'-i',pcm,wav]);
     const muxed=await muxVideoWithAudio(silent,wav,output,signal);assert.equal(muxed.success,true,muxed.error);
     const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',output],{encoding:'utf8'}));
     assert.equal(probe.streams.find(s=>s.codec_type==='video').codec_name,'h264');assert.equal(probe.streams.find(s=>s.codec_type==='audio').codec_name,'aac');
     assert.ok(Math.abs(Number(probe.format.duration)-duration)<.1);
     execFileSync('ffmpeg',['-v','error','-i',output,'-f','null','-']);
     fs.writeFileSync(path.resolve(out,name+'-metadata.json'),JSON.stringify(probe,null,2));
     console.log(`PASS ${name}: native frames + HyperFrames H.264/AAC encoding, complete decode`);
    }catch(e){await encoder.close().catch(()=>{});throw e;}
   }
   const gaStart=await page.evaluate(section=>motionPrepared.manifest.scenes.find(s=>s.id===(section==='booster'?'bima-booster-choice-finish':'bima-additions')).startSeconds,process.env.LIC_MOTION_EXPORT_SECTION);
   await encodeNative('representative',gaStart,2);
   if(process.env.LIC_MOTION_EXPORT_SECTION==='booster'){const section=await page.evaluate(()=>{const scenes=motionPrepared.manifest.scenes.filter(s=>s.id.startsWith('bima-booster-choice-'));return{start:scenes[0].startSeconds,duration:scenes.reduce((n,s)=>n+s.durationSeconds,0)};});await encodeNative('booster',section.start,section.duration);}
   if(process.env.LIC_MOTION_FULL_EXPORT){const duration=await page.evaluate(()=>motionPrepared.timeline.duration);await encodeNative('anniversary',0,duration);}
  }
  await page.evaluate(()=>window.motionPrepared.dispose());await page.close();
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
