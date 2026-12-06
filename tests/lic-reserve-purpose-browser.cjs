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
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('value-v2'));
   await page.evaluate(()=>window.LICIncomeChoice.seek(1));
   assert.equal(await page.locator('#incomeReceived').textContent(),'₹10,00,000.00');
   assert.equal(await page.locator('#protectionReserve').textContent(),'₹5,41,144.44');
   assert.equal(await page.locator('#protectionTotal').textContent(),'₹19,41,144.44');
   assert.equal(await page.locator('.protection-lifetime').isVisible(),true);
   const size=await page.locator('#choiceScene').evaluate(e=>({h:e.clientHeight,content:e.scrollHeight,w:e.clientWidth,scroll:e.scrollWidth}));
   assert.ok(size.content<=size.h+3&&size.scroll<=size.w+1,JSON.stringify({lang,width,height,...size}));
   assert.deepEqual(errors,[]);await page.close();console.log('PASS illustrative withdrawal wording and future-reserve meaning',lang,width,height);
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
