const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.join(root,pathname.endsWith('/')?pathname+'index.html':pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
 const ext=path.extname(file),mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon','.mp3':'audio/mpeg','.webp':'image/webp','.json':'application/json'}[ext]||'application/octet-stream';
 res.setHeader('Content-Type',mime);
 const size=fs.statSync(file).size;
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 if(range){
   const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),size-1):size-1;
   if(start>end){res.writeHead(416);return res.end();}
   res.writeHead(206,{'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});
   return fs.createReadStream(file,{start,end}).pipe(res);
 }
 res.setHeader('Content-Length',size);fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 for(const [width,height] of [[320,568],[390,844],[430,932],[1366,768]]){
 const page=await browser.newPage({viewport:{width,height},acceptDownloads:true,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/invincible/lic/jeevan-utsav/');
 // The new opening has two language selections, four diagonal slices, and
 // a silent timeline until approved Aoede recordings are installed.
 assert.equal(await page.locator('.chapter-panel').count(),4);
 assert.deepEqual(await page.locator('.chapter-name').allTextContents(),['Career','Family','Business','Travel']);
 assert.equal(await page.locator('[data-language="gu"]').getAttribute('aria-pressed'),'true');
 await page.locator('#next').click();
 await page.waitForFunction(()=>+document.querySelector('.scene').style.getPropertyValue('--opening-time')>0);
 assert.equal(await page.locator('#voiceAudio').getAttribute('src'),null);
 assert.match(await page.locator('#voiceStatus').textContent(),/pending/i);
 await page.locator('#next').click();
 assert.equal(await page.locator('#voiceAudio').getAttribute('src'),null);
 await page.reload();
 // Existing Hindi audio remains intact for scenes 2–7.
 await page.locator('[data-language="hi"]').click();
 assert.match(await page.locator('h1').textContent(),/सपने/);
 await page.locator('#next').click();await page.locator('#next').click();
 for (let n=2;n<=7;n++) {
   await page.waitForFunction(n=>{
     const audio=document.querySelector('#voiceAudio');
     return audio.currentSrc.endsWith('/scene-'+n+'.mp3') && audio.currentTime>0 && !audio.paused &&
       Number.isFinite(audio.duration) && document.querySelector('.stage').classList.contains('directed');
   },n);
   if(n===2){
     await page.locator('#narrate').click();
     assert.equal(await page.locator('#voiceAudio').evaluate(a=>a.paused),true);
     await page.locator('#narrate').click();
   }
   if(n<7) {
     await page.locator('#voiceAudio').evaluate(a=>{a.currentTime=a.duration-.12;});
     await page.waitForFunction(n=>document.querySelector('#counter').textContent===(n+1)+' / 7',n);
   }
 }
 await page.locator('#prev').click();
 await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentSrc.endsWith('/scene-6.mp3') && !document.querySelector('#voiceAudio').paused);
 await page.reload();
 if(width===390){
  const clip=fs.readFileSync(path.join(root,'lic/jeevan-utsav/audio/scene-1.mp3')).toString('base64');
  const fixture={kind:'invincible-life-reserve-narration-v1',clips:Array.from({length:7},(_,i)=>({scene:i+1,audioBase64:clip,speed:1}))};
  await page.locator('[data-language="hi"]').click();
  await page.locator('#voiceSettings').click();
  await page.locator('#voicePack').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.locator('#voiceSetup').waitFor({state:'hidden'});
  await page.locator('#next').click();await page.locator('#next').click();
  await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentTime>.1);
  await page.locator('#narrate').click();
  assert.equal(await page.locator('#voiceAudio').evaluate(a=>a.paused),true);
  await page.reload();
 }

 const check=async n=>{
  assert.equal(await page.locator('#counter').textContent(),n+' / 7');
  const overflow=await page.evaluate(()=>{const s=document.querySelector('.scene'),f=document.querySelector('.footer'),r=s.getBoundingClientRect();return {overflow:[...s.children].filter(e=>{let b=e.getBoundingClientRect();return getComputedStyle(e).position!=='absolute'&&b.height>0&&(b.bottom>f.getBoundingClientRect().top+1||b.top<r.top-1);}).map(e=>e.className),body:document.body.scrollHeight,window:innerHeight,stage:document.querySelector('.stage').scrollHeight};});
  if(overflow.overflow.length){console.log(await page.locator('.scene').evaluate(el=>({height:el.clientHeight,children:[...el.children].map(e=>({name:e.className,height:e.getBoundingClientRect().height}))})));} assert.deepEqual(overflow.overflow,[],width+'x'+height+' scene '+n+' '+JSON.stringify(overflow));
 };
 for(let n=1;n<=7;n++){await check(n);
 if(n===2){await page.locator('#age').evaluate(el=>{el.value=65;el.dispatchEvent(new Event('input',{bubbles:true}));});await page.locator('[data-goal="travel"]').click();await page.locator('[data-goal="family"]').click();await page.locator('[data-goal="venture"]').click();await page.locator('[data-goal="freedom"]').click();await page.locator('[data-goal="other"]').click();}
 if(n===3){assert.equal(await page.locator('#ppt option').count(),6);await page.locator('#bsa').fill('510000');assert.equal(await page.locator('#next').isDisabled(),true);await page.locator('#bsa').fill('1000000');assert.equal(await page.locator('#next').isDisabled(),false);}
 if(n===6){assert.equal(await page.locator('.goal-tabs button').count(),5);await page.locator('#goalAge').evaluate(el=>{el.value=el.min;el.dispatchEvent(new Event('input',{bubbles:true}));});await page.locator('#request').fill('1000000');await page.locator('#request').blur();assert.match(await page.locator('#drawMessage').textContent(),/capped/);await page.locator('[data-active="family"]').click();await page.locator('#goalAge').evaluate(el=>{el.value=el.min;el.dispatchEvent(new Event('input',{bubbles:true}));});assert.match(await page.locator('#drawMessage').textContent(),/Another goal/);if(width===390&&process.env.LIFE_RESERVE_SCREENSHOT)await page.screenshot({path:process.env.LIFE_RESERVE_SCREENSHOT});}
 if(n===7){assert.match(await page.locator('.summary-goals').textContent(),/blocked/);const download=page.waitForEvent('download');await page.locator('#share').click();await download;await check(n);}
 if(n<7){await page.locator('#next').click();if(n===1)await page.locator('#next').click();}
 }
 await page.locator('#next').click();
 for(let i=1;i<=5;i++)await page.locator('#next').click();
 await page.locator('[data-mode="regular"]').click();await page.locator('#next').click();
 assert.match(await page.locator('#scene').textContent(),/Multi-goal Flexi withdrawals are not available/);
 await page.locator('#prev').click();await page.locator('[data-mode="flexi"]').click();await page.locator('#next').click();
 assert.match(await page.locator('#scene').textContent(),/No goals selected/);
 assert.deepEqual(errors,[]);await page.close();console.log('Passed '+width+'×'+height);
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
