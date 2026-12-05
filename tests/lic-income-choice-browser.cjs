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
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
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
    if(i===2)assert.match(await page.locator('.benefit-equation').textContent(),/5,00,000.*10%/);
    if(i===4){
     assert.doesNotMatch(await page.locator('#choiceScene').textContent(),/Travel|Family|Business/);
     await page.evaluate(()=>window.LICIncomeChoice.seek(1));
     assert.match(await page.locator('#reserveBalance').textContent(),/2,70,572/);
     await page.locator('[data-strategy="regular"]').click();assert.equal(await page.locator('.regular-stream').count(),1);
     await page.locator('[data-strategy="reserve"]').click();assert.equal(await page.locator('.choice-cylinder').count(),1);
     await page.locator('[data-strategy="annual"]').click();
    }
    if(i===5){
     assert.match(await page.locator('.summary-figures').textContent(),/5,00,000.*2,70,572/);
     const quote=new URL(await page.locator('#choiceQuote').getAttribute('href')),message=quote.searchParams.get('text');
     assert.ok(message.includes('income-choice.html?view=shared'));assert.ok(message.includes('strategy=annual'));
     await page.locator('#openNotes').click();assert.equal(await page.locator('#choiceNotes').evaluate(e=>e.open),true);await page.keyboard.press('Escape');
    }
   }
   await page.waitForTimeout(100);
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   await page.close();console.log(`PASS Income & Choice ${lang} ${width}x${height}`);
  }
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(base+'/lic/jeevan-utsav/presentations.html?lang=gu');
  assert.match(await page.locator('#goalsPresentation').getAttribute('href'),/jeevan-utsav\/\?lang=gu$/);
  await page.locator('#incomePresentation').click();await page.locator('.opening-cinema').waitFor();assert.equal(await page.locator('html').getAttribute('lang'),'gu');
  await page.locator('#editProfile').click();await page.locator('[name=age]').fill('65');
  assert.equal(await page.locator('[name=ppt] option').last().getAttribute('value'),'10');
  await page.locator('[name=bsa]').fill('1000000');await page.locator('[name=build]').selectOption('0');await page.locator('[name=draw]').fill('200000');await page.locator('#choiceForm [type=submit]').click();
  for(let i=0;i<4;i++)await page.locator('#choiceNext').click();
  assert.equal(await page.locator('.cap-warning').count(),0);assert.match(await page.locator('.withdrawal-limit').textContent(),/75%/);
  await page.evaluate(()=>window.LICIncomeChoice.seek(1));const m=await page.evaluate(()=>window.LICIncomeChoice.getScenario());
  assert.equal(m.drawRows[0].withdrawn,75000);assert.equal(m.capped,true);
  await page.close();console.log('PASS chooser, preserved old route, custom builder and cap');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
