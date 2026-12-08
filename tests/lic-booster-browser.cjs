const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=process.cwd(),out='.test-output/lic-booster';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp'};
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined),args:['--autoplay-policy=no-user-gesture-required']});
 const inputs='view=shared&age=35&bsa=1000000&ppt=12&term=25&mode=yearly&channel=agent&existing=false';
 const enter=async(page,scenario='business')=>{
  await page.goto(base+'/lic/bima-platinum/index.html?'+inputs+'&scenario='+scenario);
  await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
  if(scenario==='anniversary')await page.click('#anniversaryContinue');
  else{await page.click('#storyModeToggleOne');await page.click('#ctaForwardBtn');await page.click('#sceneTwoNextBtn');await page.click('#sceneTwoNextBtn');}
  await page.click('#sceneTwoNextBtn');await page.click('[data-journey-step="4"]');await page.click('#sceneTwoNextBtn');await page.click('#sceneTwoNextBtn');
  await page.locator('#boosterPage').waitFor({state:'visible'});
 };
 const ready=page=>page.waitForFunction(()=>{const a=window.testAudios.at(-1);return a&&!a.paused&&Number.isFinite(a.duration)&&a.duration>0;});
 const end=async page=>{await ready(page);await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.025;});};
 try {
  const sizes=process.env.LIC_BOOSTER_COMPACT?[[390,844]]:[[320,480],[320,568],[360,640],[390,844],[430,932],[844,390],[1440,900]];
  for(const scenario of ['business','anniversary'])for(const [width,height] of scenario==='business'?sizes:[[390,844],[320,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
   await page.addInitScript(()=>{
    const AudioOriginal=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new AudioOriginal(...args);window.testAudios.push(a);return a;};
    window.deviceSpeechCalls=0;Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'hi-IN'}],speak(){window.deviceSpeechCalls++;throw Error('Device speech must not be used');}}});
   });
   await enter(page,scenario);await ready(page);const players=await page.evaluate(()=>window.testAudios.length);
   assert.equal(await page.locator('#boosterPage').getAttribute('data-audio'),'recorded');
   assert.equal(await page.locator('#storyStageCounter').innerText(),scenario==='anniversary'?'4 / 4':'6 / 6');
   assert.equal(await page.locator('#boosterPage select,#boosterPage input').count(),0);
   assert.match(await page.locator('.booster-hero').innerText(),/17.*7,00,000/s);
   assert.equal(await page.locator('#boosterProjectedValue').innerText(),'₹'+Math.round(700000*Math.pow(1.0578,8)).toLocaleString('en-IN'));
   assert.match(await page.locator('#boosterVoiceStatus').innerText(),/Recorded narration/);
   assert.equal(await page.locator('.booster-narration').isVisible(),false,'Recorded playback does not repeat the narration as another text card');
   assert.match(await page.evaluate(()=>window.testAudios.at(-1).src),scenario==='anniversary'?/anniversary-booster.mp3$/:/page6-step4.mp3$/);
   assert.equal(await page.locator('#boosterPage').getAttribute('data-phase'),'due');
   await end(page);await page.waitForFunction(()=>document.querySelector('#boosterPage').dataset.phase==='grow');await ready(page);
   assert.match(await page.evaluate(()=>window.testAudios.at(-1).src),/booster-choices.mp3$/);
   await page.click('#boosterPlayPause');assert.equal(await page.evaluate(()=>window.testAudios.at(-1).paused),true);
   assert.equal(await page.locator('#boosterPage').getAttribute('data-paused'),'true');
   await page.click('#boosterPlayPause');await end(page);await page.waitForFunction(()=>document.querySelector('#boosterPage').dataset.phase==='finish');await ready(page);
   assert.match(await page.evaluate(()=>window.testAudios.at(-1).src),/booster-growth.mp3$/);
   assert.match(await page.locator('.booster-conditions').textContent(),/2026.*2027/s);
   await page.evaluate(()=>{window.testAudios.at(-1).currentTime=3;});
   await page.waitForFunction(()=>Number(document.querySelector('#boosterPage').dataset.mediaTime)>2.9);
   await page.click('#boosterPlayPause');const held=await page.locator('#boosterPage').getAttribute('data-media-time');
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.equal(await page.locator('#boosterPage').getAttribute('data-media-time'),held,'Pausing freezes the graph at the recording time');
   if(width===390)await page.screenshot({path:`${out}/${scenario}-finish.png`});
   await page.click('#boosterPlayPause');await end(page);await page.waitForFunction(()=>document.querySelector('#boosterPage').dataset.complete==='true');
   assert.equal(await page.evaluate(()=>window.testAudios.length),players,'Booster phases share the unlocked player');
   assert.equal(await page.evaluate(()=>window.deviceSpeechCalls),0);
   await page.locator('.booster-conditions summary').click();assert.match(await page.locator('.booster-conditions').innerText(),/3 महीने/);
   const geometry=await page.locator('#boosterPage').evaluate(root=>{
    const b=root.getBoundingClientRect();return{scroll:document.documentElement.scrollWidth,width:innerWidth,within:[...root.querySelectorAll('article,figure')].filter(el=>el.getBoundingClientRect().width>0).every(el=>{const r=el.getBoundingClientRect();return r.x>=b.x-.5&&r.right<=b.right+.5;})};
   });assert.ok(geometry.scroll<=geometry.width&&geometry.within);
   for(const selector of ['#boosterPlayPause','#sceneTwoNextBtn','#previewDismissBtn']){
    await page.locator(selector).scrollIntoViewIfNeeded();const b=await page.locator(selector).boundingBox();assert.ok(b.y>=0&&b.y+b.height<=height+1&&b.height>=44);
   }
   await page.click('#sceneTwoNextBtn');await ready(page);assert.equal(await page.locator('#boosterPage').getAttribute('data-phase'),'due');
   await page.click('#previewDismissBtn');assert.equal(await page.locator('#planJourneyPage').getAttribute('data-complete'),'true');
   assert.equal(await page.evaluate(()=>window.testAudios.at(-1).paused),true);assert.match(await page.locator('#journeyStageBody4').innerText(),/19,15,096/);
   await page.click('#sceneTwoNextBtn');await ready(page);assert.equal(await page.locator('#boosterPage').getAttribute('data-phase'),'due');
   assert.deepEqual(errors,[]);console.log(`PASS ${scenario} ${width}x${height}: real MP3 phases, shared player, pause/clock, replay, Back, amounts and controls`);await page.close();
  }
  const fallback=await browser.newPage({viewport:{width:390,height:844}});
  await fallback.addInitScript(()=>{const Original=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new Original(...args);window.testAudios.push(a);return a;};});
  await fallback.route(/\/assets\/audio\//,r=>r.abort());await fallback.clock.install();await enter(fallback);
  await fallback.waitForFunction(()=>document.querySelector('#boosterVoiceStatus').textContent.includes('unavailable'));
  assert.equal(await fallback.locator('.booster-narration').isVisible(),true,'Missing-recording fallback retains readable captions');
  await fallback.clock.fastForward(7000);assert.equal(await fallback.locator('#boosterPage').getAttribute('data-phase'),'grow');
  await fallback.waitForFunction(()=>document.querySelector('#boosterVoiceStatus').textContent.includes('unavailable'));
  await fallback.click('#boosterPlayPause');await fallback.clock.fastForward(20000);assert.equal(await fallback.locator('#boosterPage').getAttribute('data-phase'),'grow');
  await fallback.click('#boosterPlayPause');await fallback.clock.fastForward(8000);assert.equal(await fallback.locator('#boosterPage').getAttribute('data-phase'),'finish');
  await fallback.waitForFunction(()=>document.querySelector('#boosterVoiceStatus').textContent.includes('unavailable'));
  await fallback.clock.fastForward(11500);assert.equal(await fallback.locator('#boosterPage').getAttribute('data-complete'),'true');
  await fallback.close();console.log('PASS missing-recording captions/timer fallback, pause/resume and completion');
  const blocked=await browser.newPage({viewport:{width:390,height:844}});
  await blocked.addInitScript(()=>{
   const Original=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new Original(...args),play=a.play.bind(a);window.testAudios.push(a);a.play=function(){if(window.blockBooster&&a.src.includes('booster-choices'))return Promise.reject(new DOMException('Tap required','NotAllowedError'));return play();};return a;};
  });
  await enter(blocked);await blocked.evaluate(()=>window.blockBooster=true);await end(blocked);
  await blocked.waitForFunction(()=>document.querySelector('#boosterVoiceStatus').textContent.includes('Tap Play'));
  assert.equal(await blocked.locator('#boosterPage').getAttribute('data-paused'),'true');
  await blocked.evaluate(()=>window.blockBooster=false);await blocked.click('#boosterPlayPause');await ready(blocked);
  assert.match(await blocked.evaluate(()=>window.testAudios.at(-1).src),/booster-choices.mp3$/);await blocked.close();console.log('PASS blocked autoplay: explicit tap retries the real recording');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
