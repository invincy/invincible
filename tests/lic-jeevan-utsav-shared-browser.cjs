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
   await fits();await next();
   await page.locator('[data-mode="regular"]').click();
   assert.equal(await page.locator('[data-mode="regular"]').getAttribute('aria-pressed'),'true');
   await next();assert.equal(await page.locator('.regular-hero').count(),1);
   await next();await fits();
   let link=new URL(await page.locator('#requestQuote').getAttribute('href'));
   assert.equal(link.hostname,'wa.me');assert.match(link.searchParams.get('text'),/mode=regular/);
   assert.match(link.searchParams.get('text'),/Age: 30.*PPT: 10 years.*BSA: ₹5,00,000/);
   await page.locator('#prev').click();await page.locator('#prev').click();
   await page.locator('[data-mode="flexi"]').click();await next();
   assert.equal(await page.locator('#flexiJourney').count(),1);
   await next();await fits();
   link=new URL(await page.locator('#requestQuote').getAttribute('href'));
   assert.match(link.searchParams.get('text'),/mode=flexi/);
   await page.goto(origin+'/lic/jeevan-utsav/index.html?view=shared&age=31&ppt=10&bsa=500000&mode=flexi&lang='+lang);
   await page.locator('.chapter-panel').first().waitFor();
   if(await page.locator('#narrate').getAttribute('aria-label')==='Pause narration')await page.locator('#narrate').click();
   await next();assert.match(await page.locator('.premium-commitment').textContent(),/₹56,475/);
   assert.match(await page.locator('.premium-commitment').textContent(),lang==='hi'?/अनुमानित/:/અંદાજિત/);
   await fits();assert.deepEqual(errors,[]);await page.close();
   console.log('Passed '+lang+' '+width+'x'+height);
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
