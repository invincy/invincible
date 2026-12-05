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
 try{
  for(const legacy of (process.env.LIC_PROTECTION_AUTO_ONLY?[]:[false,true]))for(const lang of ['hi','gu'])for(const mode of ['regular','flexi'])for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390]]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[],missing=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
   const file=legacy?'index.html':'income-choice.html',suffix=legacy?'mode='+mode:'strategy='+(mode==='regular'?'regular':'annual');
   await page.goto(base+'/lic/jeevan-utsav/'+file+'?view=shared&age=30&ppt=10&bsa=1000000&lang='+lang+'&'+suffix);
   await page.locator('.opening-cinema').waitFor();
   const audio=legacy?'#voiceAudio':'#choiceAudio',next=legacy?'#next':'#choiceNext',prev=legacy?'#prev':'#choicePrev';
   // Exercise the normal route, including Regular skipping the Flexi experience.
   for(let i=0;i<(legacy?4:mode==='regular'?4:5);i++)await page.locator(next).click();
   await page.locator('#protectionYear').waitFor();
   assert.equal(await page.locator('#protectionYear').isEnabled(),true);
   await page.waitForFunction(id=>document.querySelector(id).readyState>0,audio);
   const meta=await page.locator(audio).evaluate(a=>({duration:a.duration,src:a.currentSrc,rate:a.playbackRate}));
   assert.ok(meta.duration>15);assert.match(meta.src,new RegExp('family-v1-'+lang+'-'+mode+'\\.mp3'));assert.equal(meta.rate,1);
   const read=async()=>page.locator('.family-protection-scene').evaluate(e=>({year:+e.dataset.protectionYear,total:+e.dataset.protectionTotal,reserve:+e.dataset.protectionReserve,stage:e.dataset.protectionStage}));
   const snapshot=await read();
   assert.equal(snapshot.total,Math.round((1400000+snapshot.reserve)*100)/100);
   if(mode==='regular')assert.equal(snapshot.reserve,0);
   else assert.ok(snapshot.reserve>0);
   if(!legacy&&mode==='flexi')assert.equal(snapshot.total,1941144.44);
   await page.locator('#protectionYear').selectOption('5');
   assert.equal((await read()).total,1200000);assert.equal((await read()).reserve,0);
   assert.equal(amount(await page.locator('#protectionGa').textContent()),200000);
   await page.locator('#protectionYear').selectOption('10');assert.equal((await read()).total,1400000);
   await page.locator('#protectionYear').selectOption(String(snapshot.year));
   assert.equal((await read()).total,snapshot.total);
   // A year change pauses narration, cancels auto-navigation and shows the total.
   assert.equal(await page.locator(audio).evaluate(a=>a.paused),true);
   assert.equal((await read()).stage,'total');
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(lang=>document.fonts.check('600 16px '+(lang==='gu'?'LifeReserveGujarati':'LifeReserveDevanagari')),lang),true);
   const fit=await page.locator('.family-protection-scene').evaluate(e=>({height:e.clientHeight,content:e.scrollHeight,width:e.clientWidth,scroll:e.scrollWidth,body:document.body.scrollHeight,viewport:innerHeight}));
   assert.ok(fit.content<=fit.height+3&&fit.scroll<=fit.width+1&&fit.body<=fit.viewport+1,JSON.stringify({legacy,lang,mode,width,height,...fit}));
   await page.locator('.protection-details summary').click();
   assert.match(await page.locator('.protection-details').textContent(),/105%/);
   await page.locator('.protection-details summary').click();
   // Replay seeks both directions across the measured speech join.
   if(!legacy){await page.evaluate(()=>window.LICIncomeChoice.seek(0));assert.equal((await read()).stage,'cover');await page.evaluate(()=>window.LICIncomeChoice.seek(1));assert.equal((await read()).stage,'total');}
   await page.locator(next).click();await page.locator(legacy?'#requestQuote':'#choiceQuote').waitFor();
   await page.locator(prev).click();await page.locator('#protectionYear').waitFor();
   assert.equal((await read()).total,snapshot.total);
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   if(!legacy&&lang==='gu'&&mode==='flexi'&&width===390&&process.env.LIC_PROTECTION_SCREENSHOT){await page.evaluate(()=>window.LICIncomeChoice.seek(1));await page.screenshot({path:process.env.LIC_PROTECTION_SCREENSHOT});}
   await page.close();console.log('PASS Family Protection',legacy?'Goals':'Income',lang,mode,width,height);
  }
  // Real MP3 clock reveals the addition, then advances through the inserted page.
  const {protectionAudio}=await import('../lic/jeevan-utsav/audio/family-protection.mjs');
  for(const legacy of [false,true]){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.goto(base+'/lic/jeevan-utsav/'+(legacy?'index.html':'income-choice.html')+'?view=shared&age=30&ppt=10&bsa=1000000&lang=hi&mode=flexi');
   await page.locator('.opening-cinema').waitFor();
   for(let i=0;i<(legacy?4:5);i++)await page.locator(legacy?'#next':'#choiceNext').click();
   const id=legacy?'#voiceAudio':'#choiceAudio';
   await page.waitForFunction(id=>document.querySelector(id).readyState>0,id);
   if(await page.locator(id).evaluate(a=>a.paused))await page.locator(legacy?'#narrate':'#choicePlay').click();
   await page.waitForFunction(id=>document.querySelector(id).currentTime>.05,id);
   await page.locator(id).evaluate((a,t)=>a.currentTime=t,protectionAudio.hi.flexi.baseDuration+1.1);
   await page.waitForFunction(()=>document.querySelector('.family-protection-scene').dataset.protectionStage==='total');
   const total=amount(await page.locator('#protectionTotal').textContent());
   assert.equal(total,Number(await page.locator('.family-protection-scene').getAttribute('data-protection-total')));
   await page.locator(id).evaluate(a=>a.currentTime=a.duration-.08);
   await page.locator(legacy?'#requestQuote':'#choiceQuote').waitFor({timeout:4000});
   await page.close();console.log('PASS real audio reveal and automatic family-to-closing handoff',legacy?'Goals':'Income');
  }
  // Changing the profile invalidates the former cover, GA and reserve figures.
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(base+'/lic/jeevan-utsav/income-choice.html?age=30&ppt=10&bsa=500000&lang=hi');
  await page.locator('#startChoice').click();
  for(let i=0;i<5;i++)await page.locator('#choiceNext').click();
  await page.locator('#protectionYear').waitFor();await page.locator('#editProfile').click();
  await page.locator('#choiceForm [name=age]').fill('31');await page.locator('#choiceForm [name=bsa]').fill('1000000');
  await page.locator('#choiceForm button[type=submit]').click();
  assert.equal(amount(await page.locator('#protectionCover').textContent()),1000000);
  assert.equal(amount(await page.locator('#protectionGa').textContent()),400000);
  assert.match(await page.locator('.protection-assumptions').textContent(),/Indicative/);
  await page.close();console.log('PASS profile edit recomputes protection and retains indicative status');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
