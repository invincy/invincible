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
 const base='http://127.0.0.1:'+server.address().port+'/invincible';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const lang of ['hi','gu']){
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&strategy=regular&lang='+lang);
   for(let i=0;i<3;i++)await page.locator('#choiceNext').click();
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('options'));
   assert.equal(await page.locator('#choiceCounter').textContent(),'4 / 5');
   assert.equal(await page.locator('.policy-card').count(),2);
   assert.equal(await page.locator('.choice-cylinder,.mini-cylinder,#optionInterest,#optionDepositValue').count(),0);
   await page.evaluate(()=>{const a=document.getElementById('choiceAudio');a.currentTime=a.duration-.08;});
   await page.waitForFunction(()=>document.getElementById('choiceCounter').textContent==='5 / 5');
   assert.equal(await page.locator('#lifetimeFinale').isVisible(),true,'Regular goes straight to the lifetime closing');
   assert.equal(await page.locator('.regular-stream').count(),0,'the extra Regular payout scene is skipped');
   await page.locator('#choicePrev').click();assert.equal(await page.locator('#choiceCounter').textContent(),'4 / 5');
   await page.locator('[data-policy=flexi]').click();assert.equal(await page.locator('#choiceCounter').textContent(),'4 / 6');
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('options'));
   const t=await page.evaluate(()=>window.LICIncomeChoice.getMotionTiming());
   await page.evaluate(f=>window.LICIncomeChoice.seek(f),(t.cues[1].start+.6)/t.duration);
   if(process.env.LIC_FLOW_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.LIC_FLOW_SCREENSHOT_DIR,lang+'-page4.png')});
   await page.locator('#choiceNext').click();assert.equal(await page.locator('#choiceCounter').textContent(),'5 / 6');
   assert.equal(await page.locator('.choice-cylinder').count(),1);assert.equal(await page.locator('.policy-card,.strategy-tabs').count(),0);
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('reserve'));
   await page.evaluate(()=>window.LICIncomeChoice.seek(.5));
   if(process.env.LIC_FLOW_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.LIC_FLOW_SCREENSHOT_DIR,lang+'-page5.png')});
   await page.locator('#choiceNext').click();
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('journey'));
   const closing=await page.evaluate(()=>window.LICIncomeChoice.getSummaryTiming());
   assert.equal(closing.cues.some(c=>c.key==='build'),false);
   assert.equal(await page.locator('button[data-summary-key=build]').count(),0,'reserve build is a prior snapshot, not another replay chapter');
   assert.deepEqual(errors,[]);await page.close();console.log('PASS distinct choice/demo/closing, Regular skip, automatic advance and Back',lang);
   const author=await browser.newPage({viewport:{width:320,height:568}});
   await author.goto(base+'/lic/jeevan-utsav/income-choice.html?lang='+lang);
   await author.locator('#startChoice').click();await author.locator('#editProfile').click();
   await author.locator('#choiceForm [name=strategy]').selectOption('reserve');await author.locator('#choiceForm [type=submit]').click();
   for(let i=0;i<4;i++)await author.locator('#choiceNext').click();
   assert.equal((await author.evaluate(()=>window.LICIncomeChoice.getProfile())).strategy,'reserve');
   assert.equal(await author.locator('.choice-cylinder').count(),1);assert.equal(await author.locator('.strategy-tabs').count(),0);
   const quote=await author.evaluate(()=>window.LICIncomeChoice.getScenario());assert.equal(quote.rows.filter(r=>r.withdrawn>0).length,1);
   await author.close();console.log('PASS one-time usage remains available in the existing settings',lang);
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
