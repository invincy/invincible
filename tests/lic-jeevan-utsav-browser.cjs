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
 try {
 for(const [width,height] of [[320,568],[390,844],[430,932],[1366,768]]){
  const page=await browser.newPage({viewport:{width,height},acceptDownloads:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/invincible/lic/jeevan-utsav/?lang=hi');
  const next=()=>page.locator('#next').click();
  const prev=()=>page.locator('#prev').click();
  const scene=page.locator('#scene');
  const check=async(n,shot)=>{
   assert.equal(await page.locator('#counter').textContent(),n+' / 6');
   const bounds=await page.evaluate(()=>{const s=document.querySelector('.scene');return {height:s.clientHeight,scroll:s.scrollHeight,window:innerHeight,body:document.body.scrollHeight};});
   assert.ok(bounds.body<=bounds.window+1,JSON.stringify(bounds));
   if(n>=3)assert.ok(bounds.scroll<=bounds.height+3,width+'x'+height+' screen '+n+' '+JSON.stringify(bounds));
   if(shot&&width===390&&process.env.LIFE_RESERVE_SCREENSHOT_DIR){fs.mkdirSync(process.env.LIFE_RESERVE_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.LIFE_RESERVE_SCREENSHOT_DIR,shot+'.png')});}
  };
  assert.equal(await page.locator('.chapter-panel').count(),4);
  await next();await check(2);
  await page.locator('#configAge').evaluate(e=>{e.value=65;e.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('#ppt option').count(),6);
  await page.locator('#bsa').fill('510000');assert.ok(await page.locator('#next').isDisabled());
  await page.locator('#bsa').fill('1000000');assert.ok(await page.locator('#next').isEnabled());
  await next();await check(3,'03-premium');
  assert.equal(await page.locator('.year-ticks i').count(),10);
  assert.match(await scene.textContent(),/₹1,00,000/);
  assert.equal(await page.locator('#voiceAudio').getAttribute('src'),null);
  await next();await check(4,'04-options');
  assert.match(await scene.textContent(),/5.5%/);
  await next();await check(5,'05-flexi');
  assert.equal(await page.locator('.goal-tabs button').count(),3);
  await page.locator('#goalAge').evaluate(e=>{e.value=e.min;e.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('#request').fill('1000000');await page.locator('#request').blur();
  assert.match(await page.locator('#drawMessage').textContent(),/capped/);
  await page.locator('[data-active="family"]').click();
  await page.locator('#goalAge').evaluate(e=>{e.value=e.min;e.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.match(await page.locator('#drawMessage').textContent(),/Another goal/);
  await next();await check(6,'06-protection');
  assert.match(await scene.locator('h1').textContent(),/Protection for family/);
  assert.equal(await scene.locator('details').getAttribute('open'),null);
  await scene.locator('summary').click();assert.match(await scene.locator('details').textContent(),/no maturity benefit/i);await scene.locator('summary').click();
  const download=page.waitForEvent('download');await page.locator('#share').click();await download;
  await prev();await prev();await page.locator('[data-mode="regular"]').click();
  await next();await check(5,'05-regular');
  assert.match(await scene.textContent(),/Every eligible year/);
  assert.equal(await page.locator('.goal-tabs').count(),0);
  await next();await check(6);
  assert.match(await scene.textContent(),/REGULAR ANNUAL INCOME/);
  assert.deepEqual(errors,[]);
  await page.close();console.log('Passed '+width+'×'+height);
 }
 const gu=await browser.newPage({viewport:{width:390,height:844}});
 await gu.goto('http://127.0.0.1:'+server.address().port+'/invincible/lic/jeevan-utsav/?lang=gu');
 assert.match(await gu.locator('h1').textContent(),/સપનાં/);
 await gu.locator('#next').click();await gu.locator('#next').click();
 assert.equal(await gu.locator('#voiceAudio').getAttribute('src'),null);
 await gu.close();
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
