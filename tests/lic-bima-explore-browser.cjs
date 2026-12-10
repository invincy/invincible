const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd(),out='.test-output/lic-bima-explore';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4','.svg':'image/svg+xml','.webp':'image/webp'};
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
const inputs='age=30&ppt=15&term=30&bsa=300000&mode=yearly&channel=agent&existing=false';
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--autoplay-policy=no-user-gesture-required']});
 try{
  for(const [width,height]of [[320,480],[390,844],[844,390],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
   await page.goto(base+'/lic/bima-platinum/calculator.html?'+inputs);
   await page.waitForSelector('[data-fd-balance]');
   assert.equal(await page.locator('[data-fd-balance]').innerText(),'₹5,53,345');
   assert.equal(await page.locator('[data-fd-tax]').inputValue(),'15');
   assert.equal(await page.locator('[data-fd-lic]').innerText(),'₹5,71,278');
   assert.match(await page.locator('[data-fd-verdict]').innerText(),/Bima Platinum/);
   assert.match(await page.locator('#policyExistingPreview').innerText(),/If eligible.*6,782/);
   const premium=await page.locator('#policyPremiumPreview').innerText();
   await page.check('#policyExampleExisting');
   assert.equal(await page.locator('#policyPremiumPreview').innerText(),premium);
   assert.match(await page.locator('#policyExistingPreview').innerText(),/Included.*6,782/);
   assert.match(await page.locator('#benefitSummary article').last().innerText(),/included.*6,782.*7% → 7.175%/s);
   assert.equal(await page.locator('[data-fd-lic]').innerText(),'₹5,78,060');
   await page.selectOption('[data-fd-tax]','20');
   assert.equal(await page.locator('[data-fd-balance]').innerText(),'₹4,68,777');
   assert.equal(await page.locator('[data-fd-exempt]').count(),0);
   assert.match(await page.locator('.fd-household').innerText(),/combined income.*15 lakh/s);
   assert.match(await page.locator('[data-fd-verdict]').innerText(),/Bima Platinum.*1,09,283/);
   await page.selectOption('[data-fd-tax]','30');assert.equal(await page.locator('[data-fd-balance]').innerText(),'₹3,21,251');
   await page.fill('[data-fd-rate]','0');assert.match(await page.locator('[data-fd-verdict]').innerText(),/year 24.*1,75,575/);
   await page.fill('[data-fd-rate]','');assert.equal(await page.locator('[data-fd-balance]').count(),0);assert.match(await page.locator('[data-fd-error]').innerText(),/0%.*20%/);
   await page.fill('[data-fd-rate]','6.05');await page.selectOption('[data-fd-tax]','0');
   await page.selectOption('#policyExampleMode','monthly');
   const exact=await page.evaluate(async()=>{const {compareFD}=await import('./../shared/fd-comparison.mjs');const r=BimaPlatinumBenefits.calculate({...BimaPlatinumBenefits.defaults,age:30,existing:true,mode:'monthly'});return BimaPlatinumBenefits.money(compareFD(r).balance);});
   assert.equal(await page.locator('[data-fd-balance]').innerText(),exact);
   await page.selectOption('#policyExampleMode','yearly');
   if([390,1440].includes(width)){await page.locator('#fdComparison').screenshot({path:`${out}/${width}-comparison.png`});await page.screenshot({path:`${out}/${width}-calculator.png`,fullPage:true});}
   await page.click('#calculatorExploreButton');assert.equal(await page.locator('dialog.plan-explorer').isVisible(),true);
   assert.equal(await page.locator('.explorer-topic').count(),5);
   assert.equal(await page.locator('.explorer-more.explorer-topic').count(),1,'More plans is a full card');
   assert.match(await page.locator('.explorer-title').innerText(),/^Explore your plan$/);
   const cards=await page.locator('.explorer-topic').evaluateAll(els=>els.map(el=>getComputedStyle(el).backgroundImage));
   assert.equal(new Set(cards).size,5,'Every action has its own colour');
   assert.match(await page.locator('.explorer-more').getAttribute('href'),/\/lic\/agent\/$/);
   await page.click('[data-topic="loan"]');await page.click('[data-guide-step="1"]');assert.match(await page.locator('.guide-figure').innerText(),/50%.*surrender value/s);
   await page.click('.explorer-back');await page.click('[data-topic="benefits"]');await page.click('[data-guide-step="1"]');assert.match(await page.locator('.guide-figure').innerText(),/6,782/);
   await page.keyboard.press('Escape');assert.equal(await page.locator('dialog.plan-explorer').isVisible(),false);assert.equal(await page.locator('#calculatorExploreButton').evaluate(e=>e===document.activeElement),true);
   if(width===390){await page.fill('#policyExampleBsa','6000000');await page.selectOption('[data-fd-tax]','15');assert.match(await page.locator('[data-fd-verdict]').innerText(),/after-tax winner नहीं/);assert.match(await page.locator('[data-fd-tax-note]').innerText(),/exceeds/);}
   await page.fill('#policyExampleBsa','305000');assert.equal(await page.locator('#fdComparison').isVisible(),false);assert.equal(await page.locator('#calculatorExploreEntry').isVisible(),false);
   await page.goto(base+'/lic/bima-platinum/calculator.html?view=shared&'+inputs);
   assert.equal(await page.locator('#policyExampleSelection input,#policyExampleSelection select').count(),0);
   assert.equal(await page.locator('[data-fd-balance]').innerText(),'₹5,53,345');await page.selectOption('[data-fd-tax]','20');
   assert.equal(await page.locator('[data-fd-balance]').innerText(),'₹4,68,777');
   assert.equal(new URL(page.url()).searchParams.get('existing'),'false','Exploration does not mutate shared policy inputs');
   await page.goto(base+'/lic/bima-platinum/calculator.html?view=shared&age=30');assert.equal(await page.locator('#fdComparison').isVisible(),false);
   await page.goto(base+'/lic/bima-platinum/index.html?view=shared&'+inputs);
   await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
   await page.click('.lic-scene-navigation:visible [data-scene-id="p6"]');
   assert.equal(await page.locator('#stageContainer').getAttribute('data-story-step'),'6');
   if(width===390)await page.screenshot({path:`${out}/${width}-booster-clean-footer.png`});
   await page.click('.lic-scene-navigation:visible [data-scene-id="explore"]');
   assert.equal(await page.locator('dialog.plan-explorer').isVisible(),true);assert.equal(await page.locator('#boosterPage').getAttribute('data-paused'),'true');
   if(width===390)await page.screenshot({path:`${out}/${width}-questions.png`});
   await page.click('[data-topic="fd"]');await page.click('[data-guide-step="2"]');assert.equal(await page.locator('dialog.plan-explorer [data-fd-balance]').innerText(),'₹5,53,345');
   await page.selectOption('dialog.plan-explorer [data-fd-tax]','20');
   assert.equal(await page.locator('dialog.plan-explorer').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
   assert.equal(await page.locator('dialog .lic-scene-navigation').evaluate(e=>getComputedStyle(e).color),'rgb(20, 52, 88)');
   assert.equal(await page.locator('dialog .guide-play').evaluate(e=>getComputedStyle(e).color),'rgb(255, 255, 255)');
   if([390,1440].includes(width))await page.screenshot({path:`${out}/${width}-presentation-fd.png`});
   const geometry=await page.locator('dialog.plan-explorer').evaluate(el=>({inside:el.getBoundingClientRect().left>=0&&el.getBoundingClientRect().right<=innerWidth+1,body:el.querySelector('.explorer-body').scrollWidth<=el.querySelector('.explorer-body').clientWidth+1,viewport:document.documentElement.scrollWidth<=innerWidth}));
   assert.deepEqual(geometry,{inside:true,body:true,viewport:true});
   await page.keyboard.press('Escape');assert.equal(await page.locator('.lic-scene-navigation:visible [data-scene-id="explore"]').evaluate(e=>e===document.activeElement),true);
   await page.click('.lic-scene-navigation:visible [data-scene-id="j4"]');assert.equal(await page.locator('#bimaExploreButton').count(),0);
   assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${width}x${height}: tax, incentive, validation, modal deposits, read-only sharing, explorer, focus and containment`);
  }
  {
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
   await page.goto(base+'/lic/bima-platinum/calculator.html?view=shared&'+inputs);
   await page.waitForSelector('[data-fd-balance]');
   const motion=await page.locator('[data-fd-output]').evaluate(host=>{
    const bar=host.querySelector('[data-compare-bar]'),m=host.__exploreMotion;
    m.seek(.2);const early=getComputedStyle(bar).transform;m.seek(1);const late=getComputedStyle(bar).transform;m.seek(.2);
    return {engine:host.dataset.motionEngine,early,late,reversed:getComputedStyle(bar).transform};
   });
   assert.equal(motion.engine,'hyperframes-gsap');assert.notEqual(motion.early,motion.late);assert.equal(motion.early,motion.reversed);
   await page.selectOption('[data-fd-tax]','20');await page.click('#calculatorExploreButton');await page.click('[data-topic="fd"]');await page.click('[data-guide-step="2"]');
   assert.equal(await page.locator('dialog [data-fd-tax]').inputValue(),'20','FD assumptions carry into exploration');
   await page.selectOption('dialog [data-fd-tax]','30');await page.keyboard.press('Escape');
   await page.waitForFunction(()=>document.querySelector('#fdComparison [data-fd-tax]').value==='30');
   await page.close();console.log('PASS real HyperFrames comparison: changing frame, reverse seek and tax assumption continuity');
  }
  for(const scenario of ['business','anniversary']){
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
   await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
   await page.addInitScript(()=>{const RealAudio=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
   await page.goto(base+'/lic/bima-platinum/index.html?view=shared&'+inputs+'&scenario='+scenario);
   await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
   await page.click('.lic-scene-navigation:visible [data-scene-id="p6"]');
   for(const phase of ['due','grow','finish']){
    await page.waitForFunction(phase=>document.querySelector('#boosterPage').dataset.phase===phase,phase);
    await page.waitForFunction(()=>Number.isFinite(window.testAudios.at(-1)?.duration)&&window.testAudios.at(-1).duration>0);
    await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.06;});
   }
   await page.waitForSelector('dialog.plan-explorer[open]');assert.equal(await page.locator('.explorer-topic').count(),5);
   assert.equal(await page.locator('.lic-scene-navigation:visible [aria-current="step"]').getAttribute('data-scene-id'),'explore','Recorded ending opens the final destination directly');
   assert.equal(await page.locator('#bimaExploreButton').count(),0,'No extra question-entry CTA');
   await page.keyboard.press('Escape');await page.click('#boosterPlayPause');
   assert.equal(await page.locator('#boosterPage').getAttribute('data-phase'),'due');
   await page.close();console.log(`PASS ${scenario}: recorded Booster completion opens Explore directly; close and replay remain usable`);
  }
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
