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
  for(const lang of ['hi','gu'])for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390]])for(const query of ['strategy=annual','strategy=regular','strategy=reserve','strategy=annual&build=0&draw=0']){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[],missing=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
   await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&lang='+lang+'&'+query);
   await page.locator('.opening-cinema').waitFor();
   for(let i=0;i<(query==='strategy=regular'?4:5);i++)await page.locator('#choiceNext').click();
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.match(/value-v2/));
   await page.evaluate(()=>window.LICIncomeChoice.seek(1));
   assert.equal(await page.locator('.protection-lifetime').isVisible(),true);
   assert.equal(await page.locator('#choiceCounter').textContent(),query==='strategy=regular'?'5 / 5':'6 / 6');
   assert.match(await page.locator('.protection-lifetime').textContent(),/जीवनभर|જીવનભર/);
   assert.match(await page.locator('.protection-lifetime').textContent(),/50,000/);
   assert.match(await page.locator('#protectionYear').inputValue(),/25|22/);assert.match(await page.locator('#protectionAge').textContent(),/55|52/);
   const size=await page.locator('#choiceScene').evaluate(e=>({height:e.clientHeight,content:e.scrollHeight,width:e.clientWidth,scroll:e.scrollWidth}));
   if(size.content>size.height+3)console.log(await page.locator('#choiceScene>*').evaluateAll(es=>es.map(e=>({cls:e.className,height:e.getBoundingClientRect().height,display:getComputedStyle(e).display,row:getComputedStyle(e).gridRow}))));
   assert.ok(size.content<=size.height+3&&size.scroll<=size.width+1,JSON.stringify({lang,width,height,query,...size}));
   const model=await page.evaluate(()=>window.LICIncomeChoice.getScenario());
   assert.equal(model.lastYear,query.includes('build=0')?22:25,'lifetime view never changes the financial horizon');
   assert.equal(Number((await page.locator('#incomeReceived').textContent()).replace(/[^0-9.]/g,'')),model.totalWithdrawn);if(!query.includes('regular'))assert.equal(Number((await page.locator('#protectionReserve').textContent()).replace(/[^0-9.]/g,'')),model.reserve);
   assert.equal(await page.locator('#choiceAudio').evaluate(e=>e.playbackRate),1);
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   if(process.env.LIC_LIFETIME_SCREENSHOT_DIR&&width===390&&!query.includes('build=0'))await page.screenshot({path:path.join(process.env.LIC_LIFETIME_SCREENSHOT_DIR,lang+'-'+query.slice(9)+'.png')});
   await page.close();console.log('PASS lifetime finale',lang,width,height,query);
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
