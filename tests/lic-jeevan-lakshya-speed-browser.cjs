const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd(),{clips}=JSON.parse(fs.readFileSync('lic/jeevan-lakshya/audio/manifest.json','utf8'));
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
 const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'};
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined),args:['--autoplay-policy=no-user-gesture-required']});
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   const base=process.env.LIC_PREVIEW_URL||'http://127.0.0.1:'+server.address().port;
   await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
   // The mobile run simulates an unknown duration without mocking playback, events or currentTime.
   if(width===390)await page.addInitScript(()=>{
    const native=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'duration');
    Object.defineProperty(HTMLMediaElement.prototype,'duration',{...native,get(){
     return this.id==='storyNarration'&&this.src.includes('family.annual-income.mp3')?Infinity:native.get.call(this);
    }});
   });
   await page.goto(base+'/lic/jeevan-lakshya/');
   await page.waitForSelector('#storyNarration',{state:'attached'});
   await page.click('#openPreviewBtn');
   const cue=async key=>{await page.waitForFunction(k=>{const a=document.querySelector('#storyNarration'),s=document.querySelector('#stageContainer');return s.dataset.voiceCue===k&&s.dataset.audioStatus==='playing'&&!a.paused;},key);assert.equal(await page.locator('#storyNarration').evaluate(a=>a.playbackRate),1.1,key);};
   for(const [id,key] of [['preview','plan.premium'],['whatif','family.whatif'],['benefit0','family.rider'],['benefit1','family.premiums-stop'],['benefit2','family.annual-income'],['benefit3','family.maturity-question'],['closing','story.close']]){
    await page.locator(`[data-scene-id="${id}"]`).click();await cue(key);
    if(id==='benefit2'){
     const start=await page.locator('#storyNarration').evaluate(a=>a.currentTime);await page.waitForTimeout(1000);const elapsed=await page.locator('#storyNarration').evaluate(a=>a.currentTime)-start;assert.ok(elapsed>.65&&elapsed<1.4,'Media clock follows 1.1x playback');
     const snapshot=()=>page.evaluate(()=>{const a=document.querySelector('#storyNarration'),s=document.querySelector('#stageContainer'),packet=document.querySelector('#benefitMoney img').getAnimations()[0];return {time:a.currentTime,progress:Number(s.style.getPropertyValue('--journey-progress')),packet:packet.currentTime,beat:Number(s.dataset.incomeBeat)};});
     const duration=clips[key].duration;
     const nativeDuration=await page.locator('#storyNarration').evaluate(a=>a.duration);
     assert.equal(Number.isFinite(nativeDuration),width!==390,'Finite/non-finite native duration coverage');
     const verifyClock=async()=>{
      const sample=await snapshot(),phase=Math.min(5,sample.time/duration*5),year=Math.floor(phase),arrival=Math.max(0,Math.min(1,(phase-year-.68)/.28));
      assert.ok(Math.abs(sample.progress-(.38+.52*(year+arrival*arrival*(3-2*arrival))/5))<.04,'Road follows actual media time');
      assert.ok(Math.abs(sample.packet-phase*1800)<180,'Money packet follows actual media time');
     };
     await verifyClock();
     await page.locator('#storyModeToggle').click();const held=await page.locator('#storyNarration').evaluate(a=>a.currentTime);await page.waitForTimeout(300);assert.ok(Math.abs(await page.locator('#storyNarration').evaluate(a=>a.currentTime)-held)<.1);await page.locator('#storyModeToggle').click();await cue(key);
     // Let the recording run naturally beyond the old 4.8s fallback; do not seek.
     await page.waitForFunction(()=>document.querySelector('#storyNarration').currentTime>6);
     await verifyClock();assert.ok((await snapshot()).progress<.9,'Income road must not finish at 4.8s');
     const ending=await page.locator('#storyNarration').evaluate(a=>new Promise(resolve=>a.addEventListener('ended',()=>requestAnimationFrame(()=>resolve({progress:Number(document.querySelector('#stageContainer').style.getPropertyValue('--journey-progress')),beat:document.querySelector('#stageContainer').dataset.incomeBeat})),{once:true})));
     assert.ok(Math.abs(ending.progress-.9)<.001,'Final income arrives at native ended');assert.equal(ending.beat,'5');
     await cue('family.maturity-question');
    }
    if(id==='benefit3'){await page.locator('#storyNarration').evaluate(async a=>{const m=await fetch('./audio/manifest.json?v=26').then(r=>r.json());a.currentTime=m.clips['family.maturity-question'].duration-.08;});await cue('family.maturity');}
   }
   const checked=await page.evaluate(async()=>{const manifest=await fetch('./audio/manifest.json?v=26').then(r=>r.json()),context=new AudioContext();for(const clip of Object.values(manifest.clips)){if(clip.playbackRate!==1.1)throw Error('Unexpected speed');const b=await context.decodeAudioData(await fetch('./audio/'+clip.file).then(r=>r.arrayBuffer()));if(Math.abs(b.duration-clip.duration)>.15)throw Error('Duration mismatch');}await context.close();return Object.keys(manifest.clips).length;});assert.equal(checked,18);assert.deepEqual(errors,[]);
   await page.close();console.log(`PASS ${width}: 1.1x real-media clock, pause/resume, premium, protection/income, maturity/closing navigation, all 18 clip rates and decoded durations`);
  }
  // Only genuinely unavailable media should use the wall-clock fallback.
  const fallback=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  const base=process.env.LIC_PREVIEW_URL||'http://127.0.0.1:'+server.address().port;
  await fallback.route('**/*',r=>new URL(r.request().url()).origin!==new URL(base).origin||r.request().url().includes('family.annual-income.mp3')?r.abort():r.continue());
  await fallback.goto(base+'/lic/jeevan-lakshya/');
  await fallback.click('#openPreviewBtn');
  await fallback.waitForFunction(()=>document.querySelector('#stageContainer').dataset.audioStatus==='playing');
  await fallback.locator('[data-scene-id="benefit2"]').click();
  await fallback.waitForFunction(()=>document.querySelector('#stageContainer').dataset.audioStatus==='unavailable');
  const progress=()=>fallback.locator('#stageContainer').evaluate(s=>Number(s.style.getPropertyValue('--journey-progress')));
  await fallback.waitForFunction(()=>Number(document.querySelector('#stageContainer').style.getPropertyValue('--journey-progress'))>.38);
  await fallback.locator('#storyModeToggle').click();const pausedProgress=await progress();
  await fallback.waitForTimeout(400);assert.equal(await progress(),pausedProgress,'Unavailable-audio animation pauses');
  await fallback.locator('#storyModeToggle').click();
  await fallback.waitForFunction(held=>Number(document.querySelector('#stageContainer').style.getPropertyValue('--journey-progress'))>held,pausedProgress);
  await fallback.waitForFunction(()=>document.querySelector('#stageContainer').dataset.voiceCue==='family.maturity-question');
  await fallback.close();console.log('PASS unavailable annual narration: fallback motion, pause/resume and automatic maturity');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

