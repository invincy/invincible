const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=process.cwd(),out='.test-output/lic-public-share';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp'};
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined),args:['--autoplay-policy=no-user-gesture-required']});
 try {
  for(const [width,height] of [[320,480],[390,844],[844,390],[1440,900]]){
   const author=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await author.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
   await author.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copiedPlan=text}});
    Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.sharedPlan=data});
   });
   await author.goto(base+'/lic/bima-platinum/?age=35&ppt=12&term=25&bsa=1000000&mode=yearly&channel=agent&existing=false');
   await author.click('#storyModeToggleOne');await author.click('#ctaForwardBtn');await author.click('#sceneTwoNextBtn');await author.click('#sceneTwoNextBtn');
   await author.locator('.lic-share-trigger:visible').click();
   await author.fill('#planShare-bsa','305000');assert.equal(await author.locator('[data-share-action="copy"]').isDisabled(),true);
   await author.fill('#planShare-bsa','1000000');await author.click('[data-share-action="copy"]');
   const videoButton=author.locator('[data-video="create"]');assert.equal(await videoButton.isEnabled(),true);const videoBounds=await videoButton.boundingBox();assert.ok(videoBounds.width>=44&&videoBounds.height>=44&&videoBounds.x>=0&&videoBounds.x+videoBounds.width<=width);
   const link=await author.evaluate(()=>window.copiedPlan);assert.equal(new URL(link).searchParams.get('view'),'shared');
   await author.click('[data-share-action="share"]');assert.equal(await author.evaluate(()=>window.sharedPlan.url),link);
   if(width===390)await author.locator('.lic-share-dialog').screenshot({path:`${out}/author-share.png`});
   const recipient=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[],authRequests=[];
   recipient.on('pageerror',e=>errors.push(e.message));recipient.on('request',request=>{if(/firebase|firestore|identitytoolkit/.test(request.url()))authRequests.push(request.url());});
   await recipient.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
   await recipient.goto(link);
   assert.equal(await recipient.locator('body').getAttribute('data-shared'),'true');
   assert.equal(await recipient.locator('#stageContainer').getAttribute('data-story-step'),'1');
   await recipient.click('#storyModeToggleOne');await recipient.click('#ctaForwardBtn');await recipient.click('#sceneTwoNextBtn');await recipient.click('#sceneTwoNextBtn');
   assert.match(await recipient.locator('#policyExampleSelection').innerText(),/10,00,000.*35.*12.*25.*1,46,650/s);
   assert.equal(await recipient.locator('#policyExampleSelection input,#policyExampleSelection select').count(),0);
   assert.equal(await recipient.locator('#policyShareTools').isVisible(),false);
   assert.equal(await recipient.locator('#policyVideoTools').isVisible(),false);assert.equal(await recipient.locator('[data-video="create"]').count(),0);
   assert.equal(await recipient.locator('.desktop-tools-bar').isVisible(),false);
   const homes=await recipient.locator('a[aria-label="Restart presentation"]').evaluateAll(els=>els.map(el=>el.href));
   assert.ok(homes.length>0&&homes.every(url=>new URL(url).searchParams.get('view')==='shared'));
   if([320,390,1440].includes(width)){await recipient.locator('#stagePreviewModal').evaluate(el=>el.scrollTop=0);await recipient.screenshot({path:`${out}/${width}-recipient.png`});}
   await recipient.click('#sceneTwoNextBtn');await recipient.click('[data-journey-step="2"]');assert.match(await recipient.locator('#journeyStageBody2').innerText(),/1,00,000/);
   await recipient.click('[data-journey-step="4"]');assert.match(await recipient.locator('#journeyStageBody4').innerText(),/19,15,096/);
   await recipient.click('#sceneTwoNextBtn');await recipient.click('#sceneTwoNextBtn');assert.match(await recipient.locator('.booster-hero').innerText(),/7,00,000/);
   await recipient.click('#previewDismissBtn');await recipient.click('#previewDismissBtn');
   await recipient.click('#policyCalculatorLink');await recipient.locator('body[data-shared="true"]').waitFor();assert.equal(new URL(recipient.url()).searchParams.get('view'),'shared');
   assert.equal(await recipient.locator('#policyExampleSelection input,#policyExampleSelection select').count(),0);
   assert.match(await recipient.locator('#benefitSummary').innerText(),/19,15,096/);
   assert.equal(await recipient.locator('.global-nav').isVisible(),false);
   assert.equal(await recipient.locator('#policyShareTools').isVisible(),false);
   await recipient.click('#presentationLink');await recipient.locator('body[data-shared="true"]').waitFor();assert.equal(new URL(recipient.url()).searchParams.get('view'),'shared');
   assert.equal(await recipient.locator('#policyExampleSelection select').count(),0);assert.deepEqual(authRequests,[]);assert.deepEqual(errors,[]);
   await author.evaluate(()=>Object.defineProperty(navigator,'share',{value:async()=>{throw Object.assign(new Error('cancelled'),{name:'AbortError'});}}));
   await author.click('[data-share-action="share"]');assert.match(await author.locator('.plan-share-status').innerText(),/cancelled/);
   await author.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied');}}}));
   await author.click('[data-share-action="copy"]');assert.equal(await author.locator('.plan-share-manual input').inputValue(),link);
   await author.fill('#planShare-bsa','500000');assert.equal(await author.locator('.plan-share-manual').isVisible(),false);
   await recipient.goto(base+'/lic/bima-platinum/index.html?view=shared&bsa=1000000');
   assert.match(await recipient.locator('#policyExampleSelection').innerText(),/invalid/);assert.equal(await recipient.locator('#sceneTwoNextBtn').isDisabled(),true);
   assert.equal(await recipient.locator('#policyCalculatorLink').isVisible(),false);
   await recipient.goto(base+'/lic/bima-platinum/calculator.html?view=shared');assert.equal(await recipient.locator('#policyResults').isVisible(),false);
   const calculator=await browser.newPage({viewport:{width,height}});
   await calculator.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copiedPlan=text}}));
   await calculator.goto(base+'/lic/bima-platinum/calculator.html?age=35&ppt=12&term=25&bsa=1000000&mode=yearly&channel=agent&existing=false');
   await calculator.locator('.lic-share-trigger:visible').click();await calculator.click('[data-share-action="copy"]');assert.equal(new URL(await calculator.evaluate(()=>window.copiedPlan)).searchParams.get('bsa'),'1000000');
   await calculator.close();await author.close();await recipient.close();console.log(`PASS public share ${width}x${height}: cold-session no-auth journey/calculator, exact amounts, readonly inputs, share/copy fallbacks and invalid links`);
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
