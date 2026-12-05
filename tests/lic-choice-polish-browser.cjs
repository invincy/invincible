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
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/lic/jeevan-utsav/income-choice.html?view=shared&lang='+lang);
   for(let i=0;i<3;i++)await page.locator('#choiceNext').click();
   await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('options'));
   const timing=await page.evaluate(()=>window.LICIncomeChoice.getMotionTiming());
   const seek=t=>page.evaluate(f=>window.LICIncomeChoice.seek(f),t/timing.duration);
   const positions=mode=>page.locator('[data-transfer='+mode+'] [data-coin]').evaluateAll(es=>es.map(e=>({transform:e.style.transform,opacity:e.style.opacity})));
   for(const mode of ['regular','flexi']){
    const start=timing.cues.find(c=>c.key===mode).start;
    await seek(start+1.599);const a=await positions(mode);await seek(start+1.601);const b=await positions(mode);
    for(let i=0;i<3;i++){
     const floats=s=>s.match(/-?\d+(?:\.\d+)?/g).map(Number),aa=floats(a[i].transform),bb=floats(b[i].transform);
     assert.ok(Math.hypot(aa[0]-bb[0],aa[1]-bb[1])<1,'no visible loop-boundary reset');
    }
    await seek(start+2.8);const settled=await positions(mode);await seek(start+3.4);assert.deepEqual(await positions(mode),settled,'completed transfer remains settled');
    await page.waitForTimeout(120);assert.deepEqual(await positions(mode),settled,'pause freezes the transfer');
    if(mode==='flexi'){assert.equal(await page.locator('[data-transfer=flexi]').evaluate(e=>e.style.getPropertyValue('--wallet-charge')),'1');assert.ok(settled.every(c=>Number(c.opacity)===0));}
    if(process.env.LIC_POLISH_SCREENSHOT_DIR&&width===390&&lang==='hi'){
     await seek(start+1.15);await page.screenshot({path:path.join(process.env.LIC_POLISH_SCREENSHOT_DIR,mode+'-transfer.png')});
    }
   }
   await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.transfer-coins').first().isVisible(),false);await page.emulateMedia({reducedMotion:'no-preference'});
   await page.locator('#choiceNext').click();await page.waitForFunction(()=>document.getElementById('choiceAudio').duration>0&&document.getElementById('choiceAudio').currentSrc.includes('flow-v9'));
   const reserve=await page.evaluate(()=>window.LICIncomeChoice.getMotionTiming());
   assert.deepEqual(reserve.cues.map(c=>c.key),['accumulate','withdraw','hold']);
   assert.match(await page.locator('.reserve-history').textContent(),/Premium.*10.*Income.*13–16/);
   const history=await page.evaluate(({duration,end})=>{
    const values=[];
    for(let t=0;t<end;t+=.1){window.LICIncomeChoice.seek(t/duration);values.push({year:Number(document.getElementById('choiceScene').dataset.policyYear),phase:document.getElementById('choiceScene').dataset.flow});}
    return values;
   },{duration:reserve.duration,end:reserve.cues[0].duration});
   assert.deepEqual([...new Set(history.map(v=>v.year))],[13,14,15,16]);assert.ok(history.every(v=>v.phase==='accumulating'));
   await page.evaluate(f=>window.LICIncomeChoice.seek(f),(reserve.cues[0].duration-.05)/reserve.duration);
   assert.equal(await page.locator('#choiceFill').getAttribute('y'),'50','water agrees with the fully accumulated amount at this cue');
   if(process.env.LIC_POLISH_SCREENSHOT_DIR&&width===390&&lang==='hi')await page.screenshot({path:path.join(process.env.LIC_POLISH_SCREENSHOT_DIR,'single-accumulation.png')});
   const size=await page.locator('#choiceScene').evaluate(e=>({height:e.clientHeight,content:e.scrollHeight,width:e.clientWidth,scroll:e.scrollWidth}));
   assert.ok(size.content<=size.height+3&&size.scroll<=size.width+1,JSON.stringify({lang,width,height,...size}));
   assert.deepEqual(errors,[]);await page.close();console.log('PASS finite transfers and single accumulation',lang,width,height);
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
