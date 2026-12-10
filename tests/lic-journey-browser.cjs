const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=process.cwd(),out='.test-output/lic-journey';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
 const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp'};
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined),args:['--autoplay-policy=no-user-gesture-required']});
 try {
  for(const [width,height] of [[320,480],[320,568],[360,640],[390,844],[430,932],[844,390],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'});
   await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{const RealAudio=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
   await page.goto(base+'/lic/bima-platinum/?age=35&ppt=7&term=30&bsa=300000&mode=yearly&channel=agent&existing=false');
   await page.click('#storyModeToggleOne');
   await page.click('.lic-scene-navigation:visible [data-scene-id="p4"]');
   await page.click('.lic-scene-navigation:visible [data-scene-id="j0"]');
   assert.equal(await page.locator('#stageContainer').getAttribute('data-story-step'),'5');
   assert.equal(await page.locator('#policyExampleSelection').isVisible(),false);
   assert.equal(await page.locator('#planJourneyPage select, #planJourneyPage .journey-sample-options').count(),0);
   assert.equal(await page.locator('#journeyFinancialGraph svg').count(),1);
   assert.equal(await page.locator('#journeyFinancialGraph').getAttribute('data-ppt'),'7');
   assert.equal(await page.locator('#journeyFinancialGraph').getAttribute('data-age'),'35');
   assert.equal(await page.locator('.benefit-journey-heading,.benefit-journey-context,.benefit-journey-note').count(),0);
   await page.waitForFunction(()=>window.testAudios.at(-1).src.endsWith('page6-step1.mp3')&&Number.isFinite(window.testAudios.at(-1).duration));
   await page.evaluate(()=>window.testAudios.at(-1).playbackRate=.25);
   await page.click('#journeyPlayPause');
   assert.equal(await page.evaluate(()=>window.testAudios.at(-1).paused),true);
   await page.click('#journeyPlayPause');
   for(let stage=0;stage<5;stage++) {
    if(stage) await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.05;});
    await page.waitForFunction(stage=>document.querySelector('#journeyFinancialGraph').dataset.stage===String(stage),stage);
    await page.waitForFunction(stage=>window.testAudios.at(-1).src.endsWith(stage===1?'ga-simple.mp3':`page6-step${stage+1}.mp3`)&&Number.isFinite(window.testAudios.at(-1).duration)&&!window.testAudios.at(-1).paused,stage);
    assert.equal(await page.locator('.journey-stage[aria-expanded="true"]').count(),1);
    const card=await page.locator('.journey-stage.is-active').boundingBox();assert.ok(card.height>=108,'Expanded benefit card has room for its amount');
    assert.ok(await page.locator('.journey-stage-text > b').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=14),'Readable benefit titles');
    if(stage===1){const ga=await page.locator('.journey-ga-focus').textContent();assert.match(ga,/Guaranteed Additions.*₹.*7 premium years/s);}
    assert.equal(await page.locator('.journey-path').count(),[1,1,2,3,4][stage],'Additions use the premium phase');
    assert.equal(await page.locator('.premium-in').count(),3);
    assert.equal(await page.locator('.income-out').count(),stage>=2?3:0);
    assert.ok(await page.locator('.journey-cash-arrow').evaluateAll(arrows=>arrows.every(el=>{
     const from=el.getPointAtLength(0).y,to=el.getPointAtLength(el.getTotalLength()).y;
     return el.classList.contains('premium-in')?to>from:to<from;
    })),'Premium arrows point down; income arrows point up');
    if(stage<=1) assert.equal(await page.locator('.journey-axis').getAttribute('d'),'M24 220H151.4');
    assert.equal(await page.locator('.journey-money').count(),stage+1,'Only reached money illustrations exist');
    assert.equal(await page.locator('.benefit-journey-legend > div').count(),stage+1,'No future amounts shown');
    assert.equal((await page.locator('#journeyFinancialGraph').innerText()).includes('Maturity'),stage===4);
    if(width===320) assert.equal(await page.locator('.journey-reveal').evaluate(el=>getComputedStyle(el).animationName),'none');
    assert.equal(await page.locator('.benefit-journey-legend > .is-current').count(),1);
    await page.locator('#stagePreviewModal').evaluate(el=>el.scrollTop=el.scrollHeight);
    const bounds=await page.evaluate(()=>{
     const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
     return {upper:box('.journey-upper'),stages:box('.journey-stages'),chart:box('.journey-financial-panel'),footer:box('.scene-two-footer'),svg:box('.financial-journey-svg'),shell:box('#stagePreviewModal'),scroll:document.documentElement.scrollWidth,window:innerWidth};
    });
    if(bounds.stages.bottom>bounds.chart.y){console.log(bounds);await page.screenshot({path:out+'/failure.png'});}
    assert.ok(bounds.chart.y>=bounds.upper.bottom-1,'Chart follows upper section');
    assert.ok(bounds.stages.bottom<=bounds.chart.y,'Accordion clears graph');
    assert.ok(bounds.chart.bottom<=bounds.footer.y+1,'Graph clears footer');
    assert.ok(bounds.svg.width>250&&bounds.svg.height>110,'Chart is prominent');
    assert.ok(bounds.scroll<=bounds.window,'No horizontal page overflow');
    assert.ok(bounds.chart.x>=bounds.shell.x-1&&bounds.chart.right<=bounds.shell.right+1,'Card within shell');
    assert.ok(bounds.chart.width>=bounds.shell.width-26,'Chart fills the available mobile width');
    if([390,1440,320].includes(width)){await page.waitForTimeout(750);await page.locator('.journey-financial-panel').screenshot({path:`${out}/${width}x${height}-stage${stage+1}.png`});}
    if(stage===0&&[390,1440,320].includes(width)){await page.locator('#stagePreviewModal').evaluate(el=>el.scrollTop=0);await page.screenshot({path:`${out}/${width}x${height}-upper.png`});await page.locator('.journey-financial-panel').screenshot({path:`${out}/${width}x${height}-chart.png`});}
   }
   await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.05;});
   await page.waitForFunction(()=>document.querySelector('#planJourneyPage').dataset.complete==='true');
   assert.equal(await page.locator('#storyNextLabel').innerText(),'अब Booster की choice देखें');
   assert.equal(await page.locator('.journey-reveal').evaluate(el=>el.getBBox().width),600,'Completion retains the entire revealed journey');
   assert.equal(await page.locator('.journey-money.is-current').evaluate(el=>getComputedStyle(el).opacity),'1','Completed maturity illustration remains visible');
   await page.click('#journeyPlayPause');await page.waitForFunction(()=>document.querySelector('#journeyFinancialGraph').dataset.stage==='0');
   assert.equal(await page.locator('.journey-path').count(),1,'Replay resets the extent');
   assert.ok(await page.locator('.journey-reveal').evaluate(el=>el.getBBox().width<=205),'Replay clears the completed extension');
   await page.click('[data-journey-step="3"]');
   assert.equal(await page.locator('.journey-path').count(),3);
   await page.click('[data-journey-step="1"]');
   assert.equal(await page.locator('.journey-path').count(),1,'Selecting additions returns to the premium period');
   await page.click('.lic-scene-navigation:visible [data-scene-id="p4"]');
   assert.match(await page.locator('#policyExampleSelection').innerText(),/Age 35.*Pay for 7/s);
   assert.equal(await page.evaluate(()=>window.testAudios.at(-1).paused),false,'Page 4 recording starts');
   await page.click('.lic-scene-navigation:visible [data-scene-id="j0"]');assert.match(await page.locator('#journeyStageBody0').innerText(),/87,495/);
   assert.deepEqual(errors,[]);console.log(`PASS ${width}x${height}: all stages, real audio endings, selection, replay, Back and bounds`);
   await page.close();
  }

  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
   await page.goto(base+'/lic/bima-platinum/?view=shared&age=30&ppt=15&term=30&bsa=300000&mode=yearly&channel=agent&existing=false');
   await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
   await page.click('.lic-scene-navigation:visible [data-scene-id="j4"]');
   const x=await page.locator('[data-policy-year]').evaluateAll(els=>Object.fromEntries(els.map(e=>[e.dataset.policyYear,e.transform.baseVal.getItem(0).matrix.e])));
   assert.ok(Math.abs((x[15]-x[0])/(x[20]-x[15])-3)<1e-6,'15-year PPT occupies three times the five-year booster gap');
   await page.locator('.journey-stage.is-active').screenshot({path:`${out}/${width}-15pay-maturity-card.png`});
   await page.locator('.journey-upper').screenshot({path:`${out}/${width}-15pay-upper.png`});
   await page.locator('#stagePreviewModal').evaluate(el=>el.scrollTop=el.scrollHeight);
   const graphBox=await page.locator('.journey-financial-panel').boundingBox(),footerBox=await page.locator('.scene-two-footer').boundingBox();
   assert.ok(graphBox.y+graphBox.height<=footerBox.y+1,'Entire graph clears playback/footer at the end of scrolling');
   await page.locator('.journey-financial-panel').screenshot({path:`${out}/${width}-15pay-graph.png`});
   await page.close();console.log(`PASS ${width}: 15-pay / year-20 Booster proportional scale and expanded maturity card`);
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
