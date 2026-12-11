const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=process.cwd(),out='.test-output/lic-lakshya-upfront';fs.mkdirSync(out,{recursive:true});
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
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined),args:['--autoplay-policy=no-user-gesture-required']});
 try{
 for(const [width,height] of [[320,480],[390,844],[844,390],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copiedPlan=text}});});
  await page.goto(base+'/lic/jeevan-lakshya/');
  await page.waitForSelector('#configurationPanel');assert.equal(await page.locator('#stageContainer').getAttribute('data-flow-step'),'configure');
  assert.equal(await page.locator('#storyNarration').evaluate(a=>a.paused),true,'No narration before Start');
  assert.equal(await page.locator('#setupPremium').innerText(),'₹9,222');assert.equal(await page.locator('#profileAge option').count(),33);
  await page.getByLabel('Parent age',{exact:true}).selectOption('30');await page.getByLabel('Policy term',{exact:true}).selectOption('21');await page.getByLabel('Cover amount · ₹',{exact:true}).fill('500000');
  assert.equal(await page.locator('#setupPremium').innerText(),'₹26,003');assert.match(await page.locator('#setupTerm').innerText(),/Pay 18 years.*21-year.*5,00,000/);
  await page.fill('#profileCover','190000');assert.equal(await page.locator('#openPreviewBtn').isDisabled(),true);assert.match(await page.locator('#setupError').innerText(),/at least/);await page.fill('#profileCover','500000');
  await page.selectOption('#profileAge','20');await page.selectOption('#profileTerm','17');assert.equal(await page.locator('#openPreviewBtn').isDisabled(),true);assert.match(await page.locator('#setupError').innerText(),/unavailable/);
  await page.selectOption('#profileAge','30');await page.selectOption('#profileTerm','21');
  await page.locator('.lic-share-trigger:visible').click();assert.equal(await page.locator('#planShare-age').inputValue(),'30');assert.equal(await page.locator('#planShare-term').inputValue(),'21');assert.equal(await page.locator('#planShare-sa').inputValue(),'500000');assert.match(await page.locator('.lic-share-preview').innerText(),/26,003/);await page.locator('.lic-share-close').click();
  if([390,1440].includes(width))await page.locator('#configurationPanel').screenshot({path:`${out}/${width}-setup.png`});
  const geometry=await page.locator('#configurationPanel').evaluate(e=>({width:e.scrollWidth,client:e.clientWidth}));assert.ok(geometry.width<=geometry.client+1,'Setup has no horizontal overflow');
  await page.evaluate(()=>{const stage=document.querySelector('#stageContainer');window.flowHistory=[];window.voiceHistory=[];new MutationObserver(()=>{flowHistory.push(stage.dataset.flowStep);voiceHistory.push(stage.dataset.voiceCue);}).observe(stage,{attributes:true,attributeFilter:['data-flow-step','data-voice-cue']});});
  const cue=async key=>page.waitForFunction(k=>document.querySelector('#stageContainer').dataset.voiceCue===k&&document.querySelector('#stageContainer').dataset.audioStatus==='playing',key);
  const finish=async()=>page.locator('#storyNarration').evaluate(async a=>{const m=await fetch('./audio/manifest.json?v=26').then(r=>r.json());a.currentTime=m.clips[document.querySelector('#stageContainer').dataset.voiceCue].duration-.05;});
  await page.click('#openPreviewBtn');await cue('intro.dreams');
  assert.equal(await page.locator('#goalChoices button,#goalCoin:is(button),#selectionPanel,#goalHint').count(),0,'No goal-selection controls');
  await finish();await cue('intro.plan');
  // The playing event can precede the first layout/animation frame.
  await page.waitForFunction(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect();
   const coin=rect('#goalCoin'),left=rect('.opening-savings'),right=rect('.opening-cover'),subtitle=rect('#subtitleText');
   return left.right<coin.x+coin.width*.165&&right.left>coin.x+coin.width*.835&&coin.y+coin.height*.165>subtitle.bottom+4;
  },null,{timeout:3000});
  const opening=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();
   const coin=rect('#goalCoin');
   return {coin,left:rect('.opening-savings'),right:rect('.opening-cover'),icon:rect('.opening-savings svg'),frame:rect('#deviceFrame'),subtitle:rect('#subtitleText'),src:document.querySelector('#storyGoal').getAttribute('src')};
  });
  const visibleLeft=opening.coin.x+opening.coin.width*.165,visibleRight=opening.coin.x+opening.coin.width*.835;
  assert.ok(opening.left.right<visibleLeft&&opening.right.left>visibleRight,'Savings and cover clear the visible central coin');
  assert.ok(opening.coin.y+opening.coin.height*.165>opening.subtitle.bottom+4,'Plan coin clears opening copy');
  assert.ok(opening.coin.width*.67>opening.icon.width*2,'Plan coin dominates supporting icons');
  assert.ok(visibleLeft>=opening.frame.left&&visibleRight<=opening.frame.right,'Coin stays within portrait frame');
  assert.equal(opening.src,'assets/jeevan-lakshya.png');
  if([320,390,1440].includes(width))await page.screenshot({path:`${out}/${width}-savings-cover.png`});
  await finish();await cue('plan.premium');
  assert.equal(await page.locator('#configurationPanel').isVisible(),false);assert.equal(await page.evaluate(()=>flowHistory.includes('configure')),false,'No setup interruption after introduction');assert.equal(await page.evaluate(()=>voiceHistory.includes('profile.choose')),false,'No repeated profile narration');
  assert.deepEqual(await page.evaluate(()=>LICPlanContext.getProfile()),{age:30,term:21,sa:500000,goal:'Education'});assert.equal(await page.locator('#previewPremium').innerText(),'₹26,003');assert.equal(await page.locator('#incomeAmount').innerText(),'₹50,000 / year');assert.equal(await page.locator('#riderAmount').innerText(),'₹5,00,000');assert.equal(await page.locator('#deathMaturityAmount').getAttribute('aria-label'),'₹5,50,000');
  await page.locator('.lic-share-trigger:visible').click();assert.equal(await page.locator('#planShare-goal').inputValue(),'Education');await page.click('[data-share-action="copy"]');const link=await page.evaluate(()=>copiedPlan);const url=new URL(link);for(const [k,v] of Object.entries({age:'30',term:'21',sa:'500000',goal:'Education',view:'shared'}))assert.equal(url.searchParams.get(k),v);await page.locator('.lic-share-close').click();
  const recipient=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});recipient.on('pageerror',e=>errors.push(e.message));await recipient.goto(link);
  await recipient.waitForSelector('#previewPanel');assert.equal(await recipient.locator('#previewPremium').innerText(),'₹26,003');assert.equal(await recipient.locator('#configurationPanel').isVisible(),false);assert.equal(await recipient.locator('#profileAge').isDisabled(),true);
  const calc=await recipient.locator('#fullCalculatorLink').getAttribute('href');assert.equal(new URL(calc).searchParams.get('goal'),'Education');assert.equal(new URL(calc).searchParams.get('sa'),'500000');
  await recipient.locator('.lic-share-trigger:visible').click();assert.equal(await recipient.locator('.lic-share-dialog').getAttribute('data-readonly'),'true');assert.equal(await recipient.locator('.lic-share-form').count(),0);await recipient.locator('.lic-share-close').click();
  if(width===390){
   await page.evaluate(link=>{const iframe=document.createElement('iframe');iframe.id='compositionCheck';iframe.src=link+'&render=video';iframe.style.cssText='position:fixed;left:-1000px;width:390px;height:844px';document.body.append(iframe);},link);
   await page.waitForFunction(()=>!!document.querySelector('#compositionCheck').contentWindow.LICPresentationComposition);
   const native=await page.locator('#compositionCheck').evaluate(frame=>{const win=frame.contentWindow;win.LICPresentationComposition.setScene('premium',0);win.LICPresentationComposition.seek(1,4);return {premium:win.document.querySelector('#previewPremium').textContent,setupHidden:win.document.querySelector('#configurationPanel').hidden,paused:win.document.querySelector('#storyNarration').paused};});
   assert.deepEqual(native,{premium:'₹26,003',setupHidden:true,paused:true});
   const preset=await browser.newPage({viewport:{width:390,height:844}});await preset.goto(base+'/lic/jeevan-lakshya/?age=35&term=25&sa=200000');await preset.waitForSelector('#configurationPanel');assert.equal(await preset.locator('#profileAge').inputValue(),'35');assert.equal(await preset.locator('#setupPremium').innerText(),'₹9,535');assert.equal(await preset.locator('#stageContainer').getAttribute('data-flow-step'),'configure');await preset.close();
   const fallback=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
   await fallback.route('**/audio/*.mp3*',r=>r.abort());
   await fallback.clock.install();await fallback.goto(base+'/lic/jeevan-lakshya/');
   await fallback.click('#openPreviewBtn');await fallback.waitForFunction(()=>document.querySelector('#stageContainer').dataset.audioStatus==='unavailable');
   await fallback.clock.fastForward(4200);await fallback.waitForFunction(()=>document.querySelector('#stageContainer').dataset.voiceCue==='intro.plan'&&document.querySelector('#stageContainer').dataset.audioStatus==='unavailable');
   await fallback.clock.fastForward(2800);assert.equal(await fallback.locator('#stageContainer').getAttribute('data-flow-step'),'preview','Unavailable audio continues without a goal gate');
   await fallback.locator('[data-scene-id="intro"]').click();await fallback.getByRole('button',{name:'Skip introduction'}).click();
   assert.equal(await fallback.locator('#stageContainer').getAttribute('data-flow-step'),'preview','Skip goes directly to premium');
   await fallback.locator('[data-scene-id="configure"]').click();await fallback.clock.fastForward(30000);
   assert.equal(await fallback.locator('#stageContainer').getAttribute('data-flow-step'),'configure','Navigation cancels pending opening and premium callbacks');await fallback.close();

  }
  assert.equal(await page.evaluate(()=>voiceHistory.some(k=>k==='goal.choose'||k?.startsWith('goal.'))),false,'No goal choice or branch narration');
  assert.deepEqual(errors,[]);await page.close();await recipient.close();console.log(`PASS ${width}x${height}: upfront custom profile/premium, validation, automatic introduction → premium, dominant plan coin, no goal selection, selected sharing and read-only recipient`);
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
