const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+url.pathname.replace(/^\/invincible\//,'/'));
 const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)){res.writeHead(404);return res.end();}
 const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png'};
 res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');
 const size=fs.statSync(target).size,range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 if(range){const start=+range[1],end=range[2]?Math.min(+range[2],size-1):size-1;res.writeHead(206,{'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});return fs.createReadStream(target,{start,end}).pipe(res);}
 res.setHeader('Content-Length',size);fs.createReadStream(target).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 const base=process.env.LIC_INCOME_CHOICE_ORIGIN||'http://127.0.0.1:'+server.address().port+'/invincible';
 try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  for(const lang of ['hi','gu'])for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[],missing=[];
   page.on('pageerror',e=>errors.push(e.message));
   if(width===390)await page.route('**/audio/lifetime-v8-*-journey-*.mp3',async route=>{await new Promise(r=>setTimeout(r,250));await route.continue();});page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
   await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&age=30&ppt=10&bsa=500000&lang='+lang);
   await page.locator('.opening-cinema').waitFor();
   if(await page.locator('#choicePlay').getAttribute('aria-label')==='Pause narration')await page.locator('#choicePlay').click();
   assert.equal(await page.locator('#editProfile').isVisible(),false);
   for(let i=0;i<6;i++){
    if(i)await page.locator('#choiceNext').click();
    assert.equal(await page.locator('#choiceCounter').textContent(),(i+1)+' / 6');
    const sizes=await page.evaluate(()=>{const s=document.querySelector('#choiceScene');return {body:document.body.scrollHeight,height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scene:s.clientHeight,content:s.scrollHeight};});
    assert.ok(sizes.body<=height+1&&sizes.scrollWidth<=width+1,JSON.stringify({lang,i,...sizes}));
    assert.ok(sizes.content<=sizes.scene+3,JSON.stringify({lang,i,...sizes}));
    if(i===0){assert.equal(await page.locator('.choice-stage').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(11, 27, 48)');assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'),'#0b1b30');}
    if(i===1){assert.equal(await page.locator('.opening-dark').count(),0);assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'),'#1d4e9e');}
    if(i===1)assert.match(await page.locator('.choice-timeline').textContent(),/Age 31–40.*Age 41–42.*Age 43/);
    if(i===2){assert.match(await page.locator('.benefit-equation').textContent(),/5,00,000.*10%/);assert.match(await page.locator('.benefit-payouts').textContent(),/Age 43.*Age 44.*Age 45/);}
    if(i===3){
     await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0);
     const timing=await page.evaluate(()=>window.LICIncomeChoice.getMotionTiming());
     const seekOption=async(key,offset=.6)=>page.evaluate(f=>window.LICIncomeChoice.seek(f),(timing.cues.find(c=>c.key===key).start+offset)/timing.duration);
     await seekOption('regular');assert.equal(await page.locator('#optionInterest').evaluate(e=>getComputedStyle(e).opacity),'0');
     await seekOption('flexi');assert.equal(await page.locator('#optionDepositValue').textContent(),'+₹50,000');assert.match(await page.locator('#optionDepositLabel').textContent(),/13.*10% BSA/);assert.equal(await page.locator('#optionInterest').evaluate(e=>getComputedStyle(e).opacity),'0');
     await seekOption('rate');assert.equal(await page.locator('#optionDepositValue').textContent(),'+₹52,750');assert.match(await page.locator('#optionDepositLabel').textContent(),/14.*Income \+ Interest/);assert.equal(await page.locator('#optionInterest').evaluate(e=>getComputedStyle(e).opacity),'1');
    }
    if(i===4){
     assert.doesNotMatch(await page.locator('#choiceScene').textContent(),/Travel|Family|Business/);
     if(width===390){await page.locator('#choicePlay').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').currentTime>.4);assert.ok(Number(await page.locator('#choiceScene').getAttribute('data-balance'))>0,'real audio advances the animated reserve');await page.locator('#choicePlay').click();}
     await page.evaluate(()=>window.LICIncomeChoice.seek(1));
     assert.match(await page.locator('#reserveBalance').textContent(),/1,67,113/);
     assert.match(await page.locator('.rail-event[aria-current=step]').textContent(),/16.*Age 46/);
     const rail=await page.locator('.reserve-timeline').boundingBox(),visual=await page.locator('.reserve-visual').boundingBox();assert.ok(rail.x>=visual.x+visual.width-1,'reserve trail is on the right');
     const reserveTiming=await page.evaluate(()=>window.LICIncomeChoice.getMotionTiming()),withdrawCue=reserveTiming.cues.find(c=>c.key==='withdraw');
     await page.evaluate(f=>window.LICIncomeChoice.seek(f),(withdrawCue.start+.1)/reserveTiming.duration);assert.equal(await page.locator('#withdrawValue').textContent(),'—');
     await page.evaluate(f=>window.LICIncomeChoice.seek(f),(withdrawCue.start+2.1)/reserveTiming.duration);assert.match(await page.locator('.rail-event[aria-current=step]').textContent(),/16.*Age 46/);assert.equal(await page.locator('#choiceScene').getAttribute('data-flow'),'withdrawal');assert.match(await page.locator('.rail-event.current .rail-withdrawal').textContent(),/50,000/);assert.equal(await page.locator('.rail-event.received').count(),1);
     assert.doesNotMatch(await page.locator('#choiceScene').textContent(),/ઉપાડ|निकासी/);
     await page.locator('[data-strategy="regular"]').click();assert.equal(await page.locator('.regular-stream').count(),1);
     await page.locator('[data-strategy="reserve"]').click();assert.equal(await page.locator('.choice-cylinder').count(),1);
     await page.locator('[data-strategy="annual"]').click();
    }
    if(i===5){
     if(width===390){await page.locator('[data-summary-key=remain]').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').currentTime>10&&document.getElementById('choiceScene').dataset.summaryStage==='remain'&&!document.getElementById('choiceAudio').paused);assert.match(await page.locator('#summary-remain').textContent(),/2,70,572/);await page.locator('#choicePlay').click();await page.evaluate(()=>window.LICIncomeChoice.seek(0));}
     await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0);
     const timing=await page.evaluate(()=>window.LICIncomeChoice.getSummaryTiming());
     assert.equal(await page.locator('#choiceScene').getAttribute('data-summary-stage'),'build');assert.equal(await page.locator('#summary-remain').textContent(),'—');
     await page.evaluate(f=>window.LICIncomeChoice.seek(f),(timing.cues[1].start+.3)/timing.duration);assert.equal(await page.locator('#choiceScene').getAttribute('data-summary-stage'),'take');assert.equal(await page.locator('#summary-remain').textContent(),'—');
     assert.equal(await page.locator('#summary-take').textContent(),'₹50,000');assert.match(await page.locator('[data-summary-key=take] .summary-step-detail').textContent(),/50,000.*1\/10/);
     await page.evaluate(f=>window.LICIncomeChoice.seek(f),(timing.cues[1].start+timing.cues[1].duration*.82*.11)/timing.duration);assert.equal(await page.locator('#summary-take').textContent(),'₹1,00,000');
     await page.evaluate(()=>window.LICIncomeChoice.seek(1));
     assert.match(await page.locator('.summary-figures').textContent(),/5,00,000.*2,70,572/);
     assert.equal(await page.locator('#choiceScene').evaluate(e=>e.scrollWidth<=e.clientWidth),true,'closing recap has no horizontal scrollbar');
     const quote=new URL(await page.locator('#choiceQuote').getAttribute('href')),message=quote.searchParams.get('text');
     assert.ok(message.includes('income-choice.html?view=shared'));assert.ok(message.includes('strategy=annual'));
     await page.locator('[data-summary-key=build]').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').currentTime>.05);assert.equal(await page.locator('#choiceScene').getAttribute('data-summary-stage'),'build');await page.locator('#choicePlay').click();await page.evaluate(()=>window.LICIncomeChoice.seek(1));
     await page.locator('#openNotes').click();assert.equal(await page.locator('#choiceNotes').evaluate(e=>e.open),true);await page.keyboard.press('Escape');
    }
   }
   await page.waitForTimeout(100);
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   await page.close();console.log(`PASS Income & Choice ${lang} ${width}x${height}`);
  }
  for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390]]){
  const animated=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
  await animated.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&age=30&ppt=10&bsa=1000000&lang=hi');
  await animated.locator('.opening-cinema').waitFor();await animated.evaluate(()=>window.LICIncomeChoice.seek(0));
  for(let i=0;i<4;i++)await animated.locator('#choiceNext').click();
  await animated.waitForFunction(()=>document.getElementById('choiceAudio').duration>0);
  const motion=await animated.evaluate(()=>window.LICIncomeChoice.getMotionTiming()),take=motion.cues.find(c=>c.key==='withdraw');
  await animated.evaluate(f=>window.LICIncomeChoice.seek(f),(take.start+1.2)/motion.duration);
  assert.equal(await animated.locator('#withdrawTransfer').isVisible(),true);assert.match(await animated.locator('#withdrawTransfer').textContent(),/1,00,000/);
  const packetBox=await animated.locator('#withdrawTransfer').boundingBox();assert.ok(packetBox.x>=0&&packetBox.x+packetBox.width<=width&&packetBox.y>=0&&packetBox.y+packetBox.height<=height,'moving whole-payment label stays inside the viewport');
  const beforeWater=Number(await animated.locator('#choiceScene').getAttribute('data-water-balance'));
  assert.ok(beforeWater>334226&&beforeWater<434228);assert.equal(await animated.locator('#reserveBalance').textContent(),'₹4,34,227');
  await animated.evaluate(f=>window.LICIncomeChoice.seek(f),(take.start+.05)/motion.duration);await animated.locator('#choicePlay').click();
  await animated.waitForFunction(()=>Number(document.getElementById('choiceScene').dataset.transfer)>=1);
  assert.equal(await animated.locator('#reserveBalance').textContent(),'₹3,34,227');assert.equal(await animated.locator('.rail-event.received').count(),1);
  assert.equal(await animated.locator('#withdrawTransfer').isVisible(),false);
  await animated.locator('#choicePlay').click();await animated.close();console.log(`PASS narrated red outflow ${width}x${height} with real audio and one receipt`);
  }
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(base+'/lic/jeevan-utsav/presentations.html?lang=gu');
  assert.match(await page.locator('#goalsPresentation').getAttribute('href'),/jeevan-utsav\/\?lang=gu$/);
  await page.locator('#incomePresentation').click();await page.locator('#choiceSetup').waitFor();
  assert.equal(await page.locator('.opening-dark').count(),0);
  assert.equal(await page.locator('#choiceAudio').getAttribute('src'),null,'no default narration before the customer chooses');
  await page.locator('#setupForm [name=age]').fill('45');await page.locator('#setupForm [name=ppt]').selectOption('10');await page.locator('#setupForm [name=bsa]').fill('1000000');await page.locator('#startChoice').click();await page.locator('.opening-cinema').waitFor();
  assert.equal((await page.evaluate(()=>window.LICIncomeChoice.getProfile())).age,45);assert.equal((await page.evaluate(()=>window.LICIncomeChoice.getProfile())).draw,100000);
  if(await page.locator('#choicePlay').getAttribute('aria-label')==='Pause narration')await page.locator('#choicePlay').click();assert.equal(await page.locator('html').getAttribute('lang'),'gu');
  await page.locator('#editProfile').click();await page.locator('#choiceForm [name=age]').fill('65');
  assert.equal(await page.locator('#choiceForm [name=ppt] option').last().getAttribute('value'),'10');
  await page.locator('#choiceForm [name=bsa]').fill('1000000');await page.locator('#choiceForm [name=build]').selectOption('0');await page.locator('#choiceForm [name=draw]').fill('200000');await page.locator('#choiceForm [type=submit]').click();
  for(let i=0;i<4;i++)await page.locator('#choiceNext').click();
  assert.equal(await page.locator('.cap-warning').count(),0);assert.match(await page.locator('.withdrawal-limit').textContent(),/Actual Withdrawal/);
  await page.evaluate(()=>window.LICIncomeChoice.seek(1));const m=await page.evaluate(()=>window.LICIncomeChoice.getScenario());
  assert.equal(m.drawRows[0].withdrawn,75000);assert.equal(m.capped,true);
  await page.locator('#choiceNext').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0);assert.equal(await page.locator('[data-summary-key=build]').count(),0);assert.match(await page.locator('#choiceAudio').getAttribute('src'),/journey-take-remain/);await page.evaluate(()=>window.LICIncomeChoice.seek(1));assert.equal(await page.locator('#summary-take').textContent(),'₹'+Math.round(m.totalWithdrawn).toLocaleString('en-IN'));
  await page.close();console.log('PASS chooser, preserved old route, custom builder and cap');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
