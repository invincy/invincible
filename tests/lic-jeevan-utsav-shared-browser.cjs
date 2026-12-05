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
 const origin=process.env.LIFE_RESERVE_ORIGIN||'http://127.0.0.1:'+server.address().port+'/invincible';
 try{
  for(const lang of ['hi','gu']) for(const [width,height] of [[320,568],[390,844],[1366,768]]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/lic/jeevan-utsav/index.html?view=shared&age=30&ppt=10&bsa=500000&mode=flexi&lang='+lang);
   await page.locator('.chapter-panel').first().waitFor();
   if(await page.locator('#narrate').getAttribute('aria-label')==='Pause narration')await page.locator('#narrate').click();
   const next=()=>page.locator('#next').click();
   const fits=async()=>{
    const boxes=await page.evaluate(()=>{const scene=document.querySelector('#scene');return {scene:scene.clientHeight,content:scene.scrollHeight,body:document.body.scrollHeight,height:innerHeight};});
    assert.ok(boxes.body<=boxes.height+1,JSON.stringify(boxes));
    if(boxes.content>boxes.scene+3)console.log(await page.locator('#scene').evaluate(s=>[...s.children].map(e=>({tag:e.className,h:e.getBoundingClientRect().height,sh:e.scrollHeight,mt:getComputedStyle(e).marginTop,mb:getComputedStyle(e).marginBottom}))));
    assert.ok(boxes.content<=boxes.scene+3,`${lang} ${width} ${JSON.stringify(boxes)}`);
   };
   await next();
   assert.match(await page.locator('.premium-commitment').textContent(),/₹5,64,750/);
   assert.match(await page.locator('.benefit-anchor').textContent(),/₹16,50,000/);
   await fits();await next();await fits();
   await page.locator('[data-mode="regular"]').click();
   assert.equal(await page.locator('[data-mode="regular"]').getAttribute('aria-pressed'),'true');
   await next();assert.equal(await page.locator('.regular-hero').count(),1);
   await next();await page.locator('#protectionYear').waitFor();await fits();await next();await fits();
   let link=new URL(await page.locator('#requestQuote').getAttribute('href'));
   assert.equal(link.hostname,'wa.me');assert.match(link.searchParams.get('text'),/mode=regular/);
   assert.match(link.searchParams.get('text'),/Age: 30.*PPT: 10 years.*BSA: ₹5,00,000/);
   await page.locator('#prev').click();await page.locator('#prev').click();await page.locator('#prev').click();
   await page.locator('[data-mode="flexi"]').click();await next();
   assert.equal(await page.locator('#flexiJourney').count(),1);await fits();
   await page.locator('#journeyImage').evaluate(img=>img.decode());
   assert.ok(await page.locator('#journeyImage').evaluate(img=>img.naturalWidth>0));
   assert.match(await page.locator('#voiceAudio').getAttribute('src'),new RegExp('v8-'+lang+'-experience-flexi'));
   if(width===390){
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').readyState>0);
    const audio=await page.locator('#voiceAudio').evaluate(a=>({duration:a.duration,rate:a.playbackRate}));
    assert.ok(Math.abs(audio.duration-(lang==='hi'?25.930458333333334:31.658666666666665))<.02);
    assert.equal(audio.rate,1,'Final-speed audio is not accelerated twice');
    if(await page.locator('#voiceAudio').evaluate(a=>a.paused))await page.locator('#narrate').click();
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentTime>.05&&!document.querySelector('#voiceAudio').paused);
    const {FLEXI_TIMING}=await import('../lic/jeevan-utsav/flexi-timing.mjs');
    await page.locator('#voiceAudio').evaluate((a,t)=>{a.currentTime=t;},FLEXI_TIMING[lang].goals[0].drawStart+.2);
    await page.waitForFunction(()=>document.querySelector('#flexiJourney').dataset.phase==='withdrawing');

   }
   await next();await page.locator('#protectionYear').waitFor();await fits();await next();await fits();
   link=new URL(await page.locator('#requestQuote').getAttribute('href'));
   assert.match(link.searchParams.get('text'),/mode=flexi/);
   if(width===390){
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentTime>.05&&!document.querySelector('#voiceAudio').paused);
    assert.match(await page.locator('#voiceAudio').getAttribute('src'),new RegExp('v3-'+lang+'-6'));
    assert.equal(await page.locator('audio').count(),1,'Preloaded future audio never creates an extra playing element');
   }

   await page.goto(origin+'/lic/jeevan-utsav/index.html?view=shared&age=31&ppt=10&bsa=500000&mode=flexi&lang='+lang);
   await page.locator('.chapter-panel').first().waitFor();
   if(await page.locator('#narrate').getAttribute('aria-label')==='Pause narration')await page.locator('#narrate').click();
   await next();assert.match(await page.locator('.premium-commitment').textContent(),/₹56,475/);
   assert.match(await page.locator('.premium-commitment').textContent(),lang==='hi'?/अनुमानित/:/અંદાજિત/);
   await fits();
   if(lang==='hi'&&width===390){
    // A casual tap keeps narration-led progression, without the old 12-second hold.
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').readyState>0);
    if(await page.locator('#voiceAudio').evaluate(a=>a.paused))await page.locator('#narrate').click();
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentTime>.1&&!document.querySelector('#voiceAudio').paused);
    await page.locator('#voiceAudio').evaluate(a=>{a.currentTime=a.duration-.08;});
    const finishStarted=Date.now();
    await page.locator('h1').click();
    await page.waitForFunction(()=>document.querySelector('.stage').dataset.scene==='4',null,{timeout:1800});
    assert.ok(Date.now()-finishStarted<1800,'No multi-second silence after premium narration');
    await page.locator('#narrate').click();
    assert.match(await page.locator('[data-mode="regular"] .choice-label').textContent(),/1,50,000/);
    assert.match(await page.locator('[data-mode="flexi"] .flexi-credit').textContent(),/1,58,401/);

    // Manual navigation cancels the old recording's completion callback.
    await page.locator('#prev').click();
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').readyState>0);
    if(await page.locator('#voiceAudio').evaluate(a=>a.paused))await page.locator('#narrate').click();
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentTime>.1&&!document.querySelector('#voiceAudio').paused);
    await page.locator('#voiceAudio').evaluate(a=>{a.currentTime=a.duration-.5;});
    await next();
    await page.locator('#narrate').click();
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.stage').getAttribute('data-scene'),'4');

   }

   if(width===390){
    // Exercise the native composition entry point with deterministic narration times.
    await page.evaluate(url=>{
     const f=document.createElement('iframe');f.id='flowTestFrame';f.src=url;document.body.append(f);
    },origin+'/lic/jeevan-utsav/?view=shared&age=30&ppt=10&bsa=500000&mode=flexi&lang='+lang+'&render=video');
    await page.waitForFunction(()=>document.querySelector('#flowTestFrame').contentWindow.LICPresentationComposition);
    const timing= (await import('../lic/jeevan-utsav/flexi-timing.mjs')).FLEXI_TIMING[lang];
    const phases=await page.evaluate(timing=>{
     const f=document.querySelector('#flowTestFrame'),app=f.contentWindow.LICPresentationComposition,doc=f.contentDocument;
     const read=()=>Object.fromEntries(['journeyBefore','journeyAfter','journeyDraw','tankBalance','journeyAge','journeyPhase'].map(id=>[id,doc.getElementById(id).textContent]));
     app.setScene(5);
     const seek=t=>{app.seek(t,timing.duration);return {...read(),fill:Number(doc.getElementById('tankFill').getAttribute('height')),flow:doc.getElementById('journeyFlow').style.opacity,settled:doc.getElementById('flexiJourney').dataset.settled};};
     return timing.goals.map((c,i)=>({early:seek(c.growStart),grown:seek(c.growEnd),mid:seek((c.drawStart+c.drawEnd)/2),end:seek(c.drawEnd+.01),annual:Array.from({length:i?4:3},(_,j)=>seek(c.growStart+(c.growEnd-c.growStart)*(j+.82)/(i?4:3)))}));
    },timing);
    const amount=s=>Number(s.replace(/[^0-9.]/g,''));
    for(let i=0;i<phases.length;i++){
     const c=phases[i];
     assert.equal(c.early.journeyDraw,'—');assert.equal(c.early.flow,'0');
     assert.equal(c.grown.journeyAfter,'—');assert.equal(c.grown.flow,'0');
     assert.ok(c.grown.fill>c.early.fill,'Reserve grows before withdrawal speech');
     assert.equal(c.mid.flow,'1');assert.equal(c.mid.journeyAfter,'—');
     assert.ok(c.mid.fill<c.grown.fill&&c.mid.fill>c.end.fill,'Jar falls during the money transfer');
     assert.ok(Math.abs(amount(c.grown.tankBalance)-amount(c.mid.tankBalance)-amount(c.mid.journeyDraw))<=1,'Goal receipt and jar reduction share one progress value');
     assert.equal(c.end.flow,'0');assert.equal(c.end.tankBalance,c.end.journeyAfter);
     if(i){assert.equal(c.early.tankBalance,phases[i-1].end.tankBalance,'Carry forward the actual remainder');assert.match(c.early.journeyPhase,/4.*15.*19|4.*19.*23/);}
    }
    const {flexiLedger}=await import('../lic/jeevan-utsav/flexiLedger.mjs');
    const ledger=flexiLedger({firstYear:13,annualIncome:50000,lastYear:23,goals:[{id:'travel',year:15,requested:75000},{id:'family',year:19,requested:150000},{id:'venture',year:23,requested:200000}]});
    let annualIndex=0;
    for(const c of phases)for(const annual of c.annual){
     const row=ledger[annualIndex++];
     assert.equal(annual.settled,'true','Each year pauses on its anniversary balance');
     assert.equal(amount(annual.tankBalance),Math.round(row.available));
     assert.match(annual.journeyAge,new RegExp(String(row.year)+'$'));
    }
    assert.match(phases[0].end.journeyAfter,/83,401/);
    assert.ok(Math.abs(phases[0].end.fill/amount(phases[0].end.tankBalance)-phases[2].end.fill/amount(phases[2].end.tankBalance))<1e-6,'Cylinder capacity stays consistent across goals');
   }

   if(lang==='hi'&&width===390){
    await page.goto(origin+'/lic/jeevan-utsav/index.html?lang=hi');
    await page.locator('.chapter-panel').first().waitFor();
    if(await page.locator('#narrate').getAttribute('aria-label')==='Pause narration')await page.locator('#narrate').click();
    await next();await next();await next();
    await page.locator('[data-mode="flexi"]').click();await next();
    await page.locator('.journey-edit summary').click();
    await page.locator('#journeyEditAge').fill('46');await page.locator('#journeyEditAge').press('Tab');
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').src.includes('v5-hi-experience-flexi'));
    assert.equal(await page.locator('#voiceAudio').evaluate(a=>a.paused),true);
    await page.locator('#narrate').click();
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').currentTime>.05&&!document.querySelector('#voiceAudio').paused);
    await page.locator('#voiceAudio').evaluate(a=>{a.currentTime=4;});
    await page.waitForFunction(()=>document.querySelector('#flexiJourney').dataset.phase==='withdrawing');
    await page.locator('#narrate').click();
    await page.locator('#journeyEditAge').fill('45');await page.locator('#journeyEditAge').press('Tab');
    await page.waitForFunction(()=>document.querySelector('#voiceAudio').src.includes('v8-hi-experience-flexi'));
   }

   assert.deepEqual(errors,[]);await page.close();
   console.log('Passed '+lang+' '+width+'x'+height);
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
