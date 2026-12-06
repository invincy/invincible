const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/invincible\//,'/'));
 const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',({'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png'})[path.extname(target)]||'application/octet-stream');
 const size=fs.statSync(target).size,range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 if(range){const start=+range[1],end=range[2]?Math.min(+range[2],size-1):size-1;res.writeHead(206,{'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});return fs.createReadStream(target,{start,end}).pipe(res);}
 res.setHeader('Content-Length',size);fs.createReadStream(target).pipe(res);
});
const amount=s=>Number(s.replace(/[^\d.]/g,''));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_PROTECTION_ORIGIN||'http://127.0.0.1:'+server.address().port+'/invincible';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const {familyValueFor}=await import('../lic/jeevan-utsav/protection-model.mjs');
 const {flexiLedger}=await import('../lic/jeevan-utsav/flexiLedger.mjs');
 const {choiceScenario}=await import('../lic/jeevan-utsav/choice-model.mjs');
 try{
  for(const legacy of (process.env.LIC_PROTECTION_AUTO_ONLY?[]:[false,true]))for(const lang of ['hi','gu'])for(const mode of ['regular','flexi'])for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390]]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[],missing=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
   const file=legacy?'index.html':'income-choice.html',suffix=legacy?'mode='+mode:'strategy='+(mode==='regular'?'regular':'annual');
   await page.goto(base+'/lic/jeevan-utsav/'+file+'?view=shared&age=30&ppt=10&bsa=1000000&lang='+lang+'&'+suffix);
   await page.locator('.opening-cinema').waitFor();
   const audio=legacy?'#voiceAudio':'#choiceAudio',next=legacy?'#next':'#choiceNext',prev=legacy?'#prev':'#choicePrev';
   for(let i=0;i<(legacy?4:mode==='regular'?4:5);i++)await page.locator(next).click();
   await page.locator('#protectionYear').waitFor();await page.waitForFunction(id=>document.querySelector(id).readyState>0,audio);
   const meta=await page.locator(audio).evaluate(a=>({duration:a.duration,src:a.currentSrc,rate:a.playbackRate}));
   assert.ok(meta.duration>20);assert.match(meta.src,new RegExp('value-v2-'+lang+'-'+mode+'\\.mp3'));assert.equal(meta.rate,1);
   const snapshot=await page.locator('.combined-value-scene').evaluate(e=>({year:+e.dataset.protectionYear,total:+e.dataset.protectionTotal,reserve:+e.dataset.protectionReserve,income:+e.dataset.incomeReceived}));
   const p={age:30,ppt:10,bsa:1000000};
   const rows=legacy?flexiLedger({firstYear:13,annualIncome:100000,lastYear:70,goals:mode==='regular'?[]:[{id:'travel',year:15,requested:150000},{id:'family',year:19,requested:300000},{id:'venture',year:23,requested:400000}]}):choiceScenario({...p,draw:100000,strategy:mode==='regular'?'regular':'annual'}).rows;
   const expected=familyValueFor(p,{year:snapshot.year,mode,rows});
   assert.equal(snapshot.total,expected.amounts.total);assert.equal(snapshot.income,expected.incomeReceived);
   assert.equal(amount(await page.locator('#protectionTotal').textContent()),snapshot.total);
   assert.equal(amount(await page.locator('#incomeReceived').textContent()),snapshot.income);
   const red=await page.locator('#protectionTotal').evaluate(e=>getComputedStyle(e).color);
   const channels=red.match(/\d+/g).map(Number);assert.ok(channels[0]>channels[1]&&channels[0]>channels[2],red);
   assert.equal(await page.locator(legacy?'#requestQuote':'#choiceQuote').isVisible(),true,'quote is on the merged page');
   assert.match(await page.locator('.protection-lifetime').textContent(),/1,00,000/);
   for(const y of [5,10,13,16,snapshot.year]){
    await page.locator('#protectionYear').selectOption(String(y));
    const v=familyValueFor(p,{year:y,mode,rows});
    assert.equal(amount(await page.locator('#incomeReceived').textContent()),v.incomeReceived);
    assert.equal(amount(await page.locator('#protectionTotal').textContent()),v.amounts.total);
   }
   assert.equal(await page.locator(audio).evaluate(a=>a.paused),true);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(lang=>document.fonts.check('600 16px '+(lang==='gu'?'LifeReserveGujarati':'LifeReserveDevanagari')),lang),true);
   const fit=await page.locator('.combined-value-scene').evaluate(e=>({h:e.clientHeight,content:e.scrollHeight,w:e.clientWidth,scroll:e.scrollWidth,body:document.body.scrollHeight,viewport:innerHeight}));
   assert.ok(fit.content<=fit.h+3&&fit.scroll<=fit.w+1&&fit.body<=fit.viewport+1,JSON.stringify({legacy,lang,mode,width,height,...fit}));
   await page.locator('.protection-details summary').click();assert.match(await page.locator('.protection-details').textContent(),/105%/);await page.locator('.protection-details summary').click();
   if(!legacy){await page.evaluate(()=>window.LICIncomeChoice.seek(0));assert.equal(await page.locator('.combined-value-scene').getAttribute('data-protection-stage'),'income');await page.evaluate(()=>window.LICIncomeChoice.seek(1));assert.equal(await page.locator('.combined-value-scene').getAttribute('data-protection-stage'),'total');}
   await page.locator(prev).click();await page.locator(next).click();await page.locator('#incomeReceived').waitFor();
   assert.equal(amount(await page.locator('#incomeReceived').textContent()),snapshot.income);
   assert.equal(await page.locator(legacy?'#counter':'#choiceCounter').textContent(),legacy?'5 / 5':mode==='regular'?'5 / 5':'6 / 6');
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   if(!legacy&&lang==='gu'&&mode==='flexi'&&width===390&&process.env.LIC_PROTECTION_SCREENSHOT){await page.waitForFunction(()=>document.getElementById('choiceAudio').readyState>0);await page.evaluate(()=>window.LICIncomeChoice.seek(1));await page.screenshot({path:process.env.LIC_PROTECTION_SCREENSHOT});}
   if(legacy&&lang==='gu'&&mode==='flexi'&&width===390){const d=page.waitForEvent('download');await page.locator('#share').click();assert.match((await d).suggestedFilename(),/Life-Reserve/);}
   await page.locator(next).click();await page.locator('.opening-cinema').waitFor();
   await page.close();console.log('PASS merged closing',legacy?'Goals':'Income',lang,mode,width,height);
  }
  for(const legacy of [false,true]){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.goto(base+'/lic/jeevan-utsav/'+(legacy?'index.html':'income-choice.html')+'?view=shared&age=30&ppt=10&bsa=1000000&lang=hi&mode=flexi');
   await page.locator('.opening-cinema').waitFor();
   const next=legacy?'#next':'#choiceNext',audio=legacy?'#voiceAudio':'#choiceAudio';
   for(let i=0;i<(legacy?3:4);i++)await page.locator(next).click();
   await page.waitForFunction(id=>document.querySelector(id).readyState>0,audio);
   if(await page.locator(audio).evaluate(a=>a.paused))await page.locator(legacy?'#narrate':'#choicePlay').click();
   await page.waitForFunction(id=>document.querySelector(id).currentTime>.05,audio);
   await page.locator(audio).evaluate(a=>a.currentTime=a.duration-.08);
   await page.locator('#incomeReceived').waitFor({timeout:4000});
   await page.waitForFunction(id=>document.querySelector(id).readyState>0,audio);
   const {protectionAudio}=await import('../lic/jeevan-utsav/audio/family-value-v2.mjs');
   await page.locator(audio).evaluate((a,t)=>a.currentTime=t,protectionAudio.hi.flexi.baseDuration+.8);
   await page.waitForFunction(()=>document.querySelector('.combined-value-scene')?.dataset.protectionStage==='total');
   await page.locator(audio).evaluate(a=>a.currentTime=a.duration-.08);
   await page.waitForFunction(id=>document.querySelector(id).ended,audio);
   assert.equal(await page.locator('#incomeReceived').isVisible(),true,'ending holds both amounts on the same page');
   await page.close();console.log('PASS real audio handoff to merged ending',legacy?'Goals':'Income');
  }
  const edit=await browser.newPage({viewport:{width:390,height:844}});
  await edit.goto(base+'/lic/jeevan-utsav/income-choice.html?lang=hi');await edit.locator('#startChoice').click();
  for(let i=0;i<5;i++)await edit.locator('#choiceNext').click();
  await edit.locator('#incomeReceived').waitFor();await edit.locator('#editProfile').click();
  await edit.locator('#choiceForm [name=age]').fill('31');await edit.locator('#choiceForm [name=bsa]').fill('1000000');await edit.locator('#choiceForm [type=submit]').click();
  const edited=await edit.evaluate(()=>window.LICIncomeChoice.getScenario());
  assert.equal(amount(await edit.locator('#incomeReceived').textContent()),edited.totalWithdrawn);
  assert.equal(amount(await edit.locator('#protectionTotal').textContent()),1400000+edited.reserve);
  assert.match(await edit.locator('.protection-assumptions').textContent(),/Indicative/);
  await edit.close();console.log('PASS merged ending recomputes after profile edit');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
