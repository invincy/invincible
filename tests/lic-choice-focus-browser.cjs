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
// Exercise speech focus, paused motion and real media-ended navigation together.
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_INCOME_CHOICE_ORIGIN||'http://127.0.0.1:'+server.address().port+'/invincible';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const lang of ['hi','gu'])for(const reducedMotion of ['no-preference','reduce']){
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&lang='+lang);
   await page.locator('#choiceNext').click();
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('commitment'));
   const seek=f=>page.evaluate(f=>window.LICIncomeChoice.seek(f),f);
   await seek(.15);
   assert.equal(await page.locator('.choice-timeline>div[data-focus=current]').textContent().then(s=>s.startsWith('Premium')),true);
   const ring=()=>page.locator('.commitment-orbit').evaluate(e=>getComputedStyle(e,'::before').transform);
   const first=await ring();await seek(.25);const later=await ring();
   if(reducedMotion==='reduce')assert.equal(first,later);else assert.notEqual(first,later,'premium ring moves with audio time');
   await page.waitForTimeout(150);assert.equal(await ring(),later,'pause freezes decorative motion');
   for(const [f,stage] of [[.41,'wait'],[.60,'income'],[.9,'cover']]){
    await seek(f);assert.equal(await page.locator('#choiceScene').getAttribute('data-focus-stage'),stage);
   }
   await seek(.15);assert.equal(await page.locator('#choiceScene').getAttribute('data-focus-stage'),'premium','rewinding restores focus');
   if(process.env.LIC_FOCUS_SCREENSHOT_DIR&&lang==='hi'&&reducedMotion==='no-preference')await page.screenshot({path:path.join(process.env.LIC_FOCUS_SCREENSHOT_DIR,'premium.png')});
   await page.locator('#choiceNext').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('benefit'));
   await seek(0);assert.equal(await page.locator('.scene-amount').getAttribute('data-focus'),'future');await seek(1);
   assert.equal(await page.locator('.benefit-payouts>[data-focus=current]').count(),3);
   await page.locator('#choiceNext').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('options'));
   const timing=await page.evaluate(()=>window.LICIncomeChoice.getMotionTiming());
   const option=key=>seek((timing.cues.find(c=>c.key===key).start+.65)/timing.duration);
   await option('regular');assert.equal(await page.locator('[data-policy=regular]').getAttribute('data-focus'),'current');
   await option('flexi');assert.equal(await page.locator('[data-policy=regular]').getAttribute('data-focus'),'past');assert.equal(await page.locator('[data-policy=flexi]').getAttribute('data-focus'),'current');
   assert.ok(Number(await page.locator('[data-policy=regular]').evaluate(e=>getComputedStyle(e).opacity))<.4);
   await page.locator('[data-policy=regular]').click();
   assert.equal((await page.evaluate(()=>window.LICIncomeChoice.getProfile())).strategy,'regular');
   assert.equal(await page.locator('[data-policy=flexi]').getAttribute('data-focus'),'current','speech focus does not change selection');
   await page.locator('[data-policy=flexi]').click();
   if(process.env.LIC_FOCUS_SCREENSHOT_DIR&&lang==='hi'&&reducedMotion==='no-preference')await page.screenshot({path:path.join(process.env.LIC_FOCUS_SCREENSHOT_DIR,'flexi-focus.png')});
   await page.locator('#choiceNext').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('reserve'));
   await seek(.5);await page.locator('#choicePlay').click();
   await page.waitForFunction(()=>!document.getElementById('choiceAudio').paused);
   // A real ended event after manual Forward must continue to the closing receipt.
   await page.evaluate(()=>{const a=document.getElementById('choiceAudio');a.currentTime=a.duration-.08;});
   await page.waitForFunction(()=>document.getElementById('choiceCounter').textContent==='6 / 6');
   assert.equal(await page.locator('.choice-cylinder,.summary-mini-reserve').count(),0,'the ending does not repeat a drum');
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('journey'));
   await seek(1);const scenario=await page.evaluate(()=>window.LICIncomeChoice.getScenario());
   assert.equal(await page.locator('#summary-remain').textContent(),'₹'+Math.round(scenario.reserve).toLocaleString('en-IN'));
   assert.equal(await page.locator('#lifetimeFinale').isVisible(),true);
   assert.match(await page.locator('#lifetimeFinale h2').textContent(),/जीवनभर|જીવનભર/);
   const ending=await page.evaluate(()=>window.LICIncomeChoice.getSummaryTiming()),lifetime=ending.cues.find(c=>c.key==='lifetime');
   await seek((lifetime.start+.5)/ending.duration);
   const trail=await page.locator('.infinity-light').evaluate(e=>getComputedStyle(e).strokeDashoffset);
   await seek((lifetime.start+1.2)/ending.duration);
   const nextTrail=await page.locator('.infinity-light').evaluate(e=>getComputedStyle(e).strokeDashoffset);
   if(reducedMotion==='reduce')assert.equal(trail,nextTrail);else assert.notEqual(trail,nextTrail);
   await seek((lifetime.start-.1)/ending.duration);assert.equal(await page.locator('#lifetimeFinale').isVisible(),false,'replay restores the finite snapshot before its lifetime handoff');
   await seek(1);
   if(process.env.LIC_FOCUS_SCREENSHOT_DIR&&lang==='hi'&&reducedMotion==='no-preference')await page.screenshot({path:path.join(process.env.LIC_FOCUS_SCREENSHOT_DIR,'closing.png')});
   assert.deepEqual(errors,[]);
   await page.close();console.log('PASS speech focus, pause/seek and automatic Flexi ending',lang,reducedMotion);
  }
  // A deliberate Pause stays paused after Next; Play restores automatic flow.
  const page=await browser.newPage({viewport:{width:320,height:568}});
  await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&lang=hi');
  await page.waitForFunction(()=>!document.getElementById('choiceAudio').paused);await page.locator('#choicePlay').click();
  await page.locator('#choiceNext').click();await page.waitForTimeout(200);
  assert.equal(await page.locator('#choiceAudio').evaluate(a=>a.paused),true);
  await page.locator('#choicePlay').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0);
  await page.evaluate(()=>{const a=document.getElementById('choiceAudio');a.currentTime=a.duration-.08;});
  await page.waitForFunction(()=>document.getElementById('choiceCounter').textContent==='3 / 6');
  await page.close();console.log('PASS explicit pause and resumed automatic progression');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
