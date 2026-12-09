const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd(),out='.test-output/lic-bima-guided';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=range?+range[1]:0,end=range&&range[2]?Math.min(+range[2],size-1):size-1;
 const headers={'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4','.svg':'image/svg+xml','.webp':'image/webp','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
const profile='view=shared&age=30&ppt=15&term=30&bsa=300000&mode=yearly&channel=agent&existing=false';
const setRange=async(page,field,value)=>page.locator(`[data-guide-field="${field}"]`).evaluate((el,value)=>{el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));},value);
async function recording(page,index){await page.waitForFunction(index=>{const root=document.querySelector('.guided-explanation'),guide=root?.__guidedExplanation,a=guide?.audio;return root?.dataset.guideStep===String(index)&&root?.dataset.guideState==='playing'&&a&&!a.paused&&Number.isFinite(a.duration)&&a.duration>0;},index);}
async function finish(page,index){await recording(page,index);await page.locator('.guided-explanation').evaluate(root=>{const a=root.__guidedExplanation.audio;a.currentTime=a.duration-.07;});if(index<2)await page.waitForFunction(index=>document.querySelector('.guided-explanation').dataset.guideStep===String(index+1),index);else await page.waitForFunction(()=>document.querySelector('.guided-explanation').dataset.guideState==='complete');}
async function guideSetup(page){await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());await page.addInitScript(()=>{const RealAudio=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};window.speechSynthesis.speak=()=>{throw Error('Device speech must not be used');};});}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--autoplay-policy=no-user-gesture-required']});
 try{
  for(const [width,height]of [[320,480],[390,844],[844,390],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));await guideSetup(page);
   await page.goto(base+'/lic/bima-platinum/index.html?'+profile+'&scenario=anniversary');
   await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
   const original=await page.evaluate(()=>JSON.stringify(BimaPlanContext.getProfile()));
   await page.click('.lic-scene-navigation:visible [data-scene-id="explore"]');
   for(const topic of ['fd','loan','benefits','flex']){
    await page.click(`[data-topic="${topic}"]`);await recording(page,0);
    assert.equal(await page.locator('.guided-explanation').getAttribute('data-motion-engine'),'hyperframes-gsap');
    assert.equal(await page.locator('.guided-explanation').evaluate(el=>el.__guidedExplanation.audio.playbackRate),1);
    await page.locator('.guided-explanation').evaluate(el=>{el.__guidedExplanation.audio.currentTime=1.1;});
    await page.waitForFunction(()=>Number(document.querySelector('.guided-explanation').dataset.guideTime)>=1);
    await page.click('[data-guide-play]');await page.waitForFunction(()=>document.querySelector('.guided-explanation').__guidedExplanation.audio.paused);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));const frozen=await page.locator('.guided-explanation').getAttribute('data-guide-time');
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.equal(await page.locator('.guided-explanation').getAttribute('data-guide-time'),frozen);
    if(width===390){const motion=await page.locator('.guided-explanation').evaluate(root=>{const guide=root.__guidedExplanation,el=root.querySelector('[data-guide-enter]');guide.seek(0);const early=getComputedStyle(el).opacity;guide.seek(guide.audio.duration*.75);const late=getComputedStyle(el).opacity;guide.seek(0);const reversed=getComputedStyle(el).opacity;guide.seek(1.1);return {early,late,reversed};});assert.notEqual(motion.early,motion.late);assert.equal(motion.early,motion.reversed);}
    if(topic==='loan'){await setRange(page,'year',0);assert.match(await page.locator('.guide-figure').innerText(),/eligible नहीं/);await setRange(page,'year',2);}
    if(width===390)await page.locator('.guided-explanation').evaluate(root=>root.__guidedExplanation.seek(root.__guidedExplanation.audio.duration*.7));
    if(width===390)await page.screenshot({path:`${out}/${topic}-step1.png`});
    await page.click('[data-guide-play]');
    await finish(page,0);await recording(page,1);
    if(topic==='benefits'){
     const src=await page.locator('.guided-explanation').evaluate(el=>el.__guidedExplanation.audio.src);
     await page.check('[data-guide-field="existing"][value="true"]');assert.match(await page.locator('.guide-figure').innerText(),/6,782.*5,78,060/s);
     assert.equal(await page.locator('.guided-explanation').evaluate(el=>el.__guidedExplanation.audio.src),src,'Changing an illustration does not restart or replace narration');
    }
    if(topic==='loan'){
     await page.check('[data-guide-field="status"][value="paidup"]');assert.match(await page.locator('.guide-figure').innerText(),/65%/);
     await setRange(page,'year',15);assert.match(await page.locator('.guide-figure').innerText(),/65%.*After PPT/s);
    }
    if(topic==='flex'){
     await setRange(page,'rate',0);assert.match(await page.locator('.guide-figure').innerText(),/2,10,000/);
     await setRange(page,'rate',5.78);assert.match(await page.locator('.guide-figure').innerText(),/3,68,345/);
    }
    if(width===390)await page.locator('.guided-explanation').evaluate(root=>root.__guidedExplanation.seek(root.__guidedExplanation.audio.duration*.7));
    if(width===390)await page.screenshot({path:`${out}/${topic}-step2.png`});
    await finish(page,1);await recording(page,2);
    if(topic==='fd'){
     assert.equal(await page.locator('dialog [data-fd-balance]').innerText(),'₹8,58,088');
     await page.selectOption('dialog [data-fd-tax]','20');await page.check('dialog [data-fd-exempt]');assert.equal(await page.locator('dialog [data-fd-balance]').innerText(),'₹4,68,777');
    }
    if(topic==='flex'){
     await page.click('[data-guide-action="withdraw"]');assert.match(await page.locator('.guide-figure').innerText(),/₹0.*Entire balance withdrawn/s);
     await page.check('[data-guide-field="cancelled"][value="true"]');assert.match(await page.locator('.guide-figure').innerText(),/Cancelled/);
    }
    if(topic==='benefits'){await setRange(page,'coverYear',1);assert.match(await page.locator('.guide-figure').innerText(),/policy year 1/);}
    if(width===390)await page.locator('.guided-explanation').evaluate(root=>root.__guidedExplanation.seek(root.__guidedExplanation.audio.duration*.7));
    if(width===390)await page.screenshot({path:`${out}/${topic}-step3.png`});
    await finish(page,2);
    assert.equal(await page.evaluate(()=>testAudios.filter(a=>!a.paused&&!a.ended).length),0);
    const geometry=await page.locator('.guided-explanation').evaluate(el=>{const body=el.closest('.explorer-body');return {within:body.scrollWidth<=body.clientWidth+1,controls:[...el.querySelectorAll('.guide-play,.guide-replay,.guide-steps button')].every(b=>b.getBoundingClientRect().height>=44)};});
    assert.deepEqual(geometry,{within:true,controls:true});
    await page.click('[data-guide-replay]');await recording(page,0);
    await page.click('.explorer-back');assert.equal(await page.evaluate(()=>testAudios.filter(a=>!a.paused&&!a.ended).length),0,'Back stops the guide recording');
    assert.equal(await page.evaluate(()=>JSON.stringify(BimaPlanContext.getProfile())),original,'Exploration preserves the locked selected policy');
   }
   assert.deepEqual(errors,[]);await page.close();console.log(`PASS guided ${width}x${height}: all four topics, 12 real recordings, auto steps, media clock, pause/replay, interactive values, containment and immutable profile`);
  }
  {
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await guideSetup(page);
   await page.goto(base+'/lic/bima-platinum/calculator.html?'+profile);
   await page.click('[data-fd-explain]');await recording(page,0);assert.equal(await page.locator('.guided-explanation').getAttribute('data-guide-topic'),'fd');
   assert.equal(await page.locator('.guide-figure [data-guide-enter]').first().evaluate(el=>getComputedStyle(el).opacity),'1','Reduced motion leaves readable illustrations');
   await page.click('.explorer-back');
   await page.route('**/loan-eligibility.mp3',route=>route.abort());await page.click('[data-topic="loan"]');
   await page.waitForFunction(()=>document.querySelector('.guided-explanation').dataset.guideState==='unavailable');
   assert.equal(await page.locator('.guide-transcript').getAttribute('open'),'');
   await page.waitForFunction(()=>testAudios.every(a=>a.paused||a.ended));
   await page.unroute('**/loan-eligibility.mp3');await page.click('[data-guide-play]');await recording(page,0);
   await page.click('.explorer-back');await page.click('[data-topic="benefits"]');await recording(page,0);
   assert.equal(await page.evaluate(()=>testAudios.filter(a=>!a.paused&&!a.ended).length),1);
   await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('dialog.plan-explorer').open&&testAudios.every(a=>a.paused||a.ended));
   await page.close();console.log('PASS calculator Listen entry, reduced motion, missing recording fallback/retry, no device speech and safe topic/close audio cleanup');
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
