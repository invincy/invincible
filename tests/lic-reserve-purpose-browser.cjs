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
  for(const lang of ['hi','gu'])for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&lang='+lang+'&bsa=1000000&build=3&draw=100000');
   for(let i=0;i<5;i++)await page.locator('#choiceNext').click();
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('reserve-v10'));
   const timing=await page.evaluate(()=>window.LICIncomeChoice.getSummaryTiming()),take=timing.cues.find(c=>c.key==='take'),remain=timing.cues.find(c=>c.key==='remain');
   const seek=t=>page.evaluate(f=>window.LICIncomeChoice.seek(f),t/timing.duration);
   const checkSize=async()=>{
    const s=await page.locator('#choiceScene').evaluate(e=>({height:e.clientHeight,content:e.scrollHeight,width:e.clientWidth,scroll:e.scrollWidth}));
    assert.ok(s.content<=s.height+3&&s.scroll<=s.width+1,JSON.stringify({lang,width,height,...s}));
   };
   await seek(take.start+.1);
   assert.match(await page.locator('[data-summary-key=take] .summary-step-label').textContent(),/उदाहरण|ઉદાહરણ/);
   assert.match(await page.locator('[data-summary-key=take] .summary-step-detail').textContent(),/1 Withdrawal/);
   assert.equal(await page.locator('#summary-take').textContent(),'₹1,00,000');
   await seek(take.start+take.duration*.95);
   assert.match(await page.locator('[data-summary-key=take] .summary-step-detail').textContent(),/10 Withdrawals/);
   assert.match(await page.locator('[data-summary-key=take] .summary-step-detail').textContent(),/के बाद|પછી/);
   assert.doesNotMatch(await page.locator('.summary-journey').textContent(),/\d+\s*\/\s*10|10\s*×/);
   assert.equal(await page.locator('#summary-take').textContent(),'₹10,00,000');await checkSize();
   if(process.env.LIC_PURPOSE_SCREENSHOT_DIR&&width===390)await page.screenshot({path:path.join(process.env.LIC_PURPOSE_SCREENSHOT_DIR,lang+'-after-withdrawals.png')});
   await seek(remain.start+.7);
   assert.equal(await page.locator('#summary-remain').textContent(),'₹5,41,144');
   assert.match(await page.locator('[data-summary-key=remain]').textContent(),/Flexi Reserve.*5,41,144.*emergency/s);
   assert.equal(await page.locator('[data-summary-key=remain]').getAttribute('aria-current'),'step');await checkSize();
   if(process.env.LIC_PURPOSE_SCREENSHOT_DIR&&width===390)await page.screenshot({path:path.join(process.env.LIC_PURPOSE_SCREENSHOT_DIR,lang+'-future-reserve.png')});
   await seek(timing.duration);assert.equal(await page.locator('#lifetimeFinale').isVisible(),true);
   assert.equal(await page.locator('[data-summary-key=remain] .summary-step-label').textContent(),'Future Reserve');await checkSize();
   assert.deepEqual(errors,[]);await page.close();console.log('PASS illustrative withdrawal wording and future-reserve meaning',lang,width,height);
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
