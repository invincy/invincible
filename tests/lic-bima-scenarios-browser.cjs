const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd(),out='.test-output/lic-bima-scenarios';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
 const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
 const headers={'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4','.svg':'image/svg+xml','.webp':'image/webp','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':end-start+1};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--autoplay-policy=no-user-gesture-required']});
 const inputs='age=35&ppt=12&term=25&bsa=1000000&mode=yearly&channel=agent&existing=false';
 try{
  // Hold the controller at the network boundary to inspect actual pre-init paint.
  for(const [width,height,shared] of [[390,844,false],[390,844,true],[1440,900,true]]){
   const cold=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await cold.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
   let release;
   const controllerGate=new Promise(resolve=>{release=resolve;});
   await cold.route(/\/presentation\.js(?:\?|$)/,async route=>{await controllerGate;await route.continue();});
   try{
    await cold.goto(base+'/lic/bima-platinum/index.html?scenario=anniversary&'+(shared?'view=shared&'+inputs:''),{waitUntil:'commit'});
    await cold.locator('#anniversaryOpening').waitFor({state:'attached'});
    assert.equal(await cold.locator('.layer-stage-3d').isVisible(),false,'Business must be hidden before the controller downloads');
    assert.equal(await cold.locator('link[rel="preload"][as="image"]').count(),1);
    assert.match(await cold.locator('link[rel="preload"][as="image"]').getAttribute('href'),/anniversary-opening.webp$/);
    assert.equal(await cold.locator('#stagePreviewModal').isVisible(),false);
    assert.equal(await cold.locator('#anniversaryOpening').isVisible(),true,'Anniversary poster is the first visible scene');
    assert.equal(await cold.locator('#anniversaryContinue').isVisible(),false,'Controls wait for the selected profile and handlers');
    assert.equal(await cold.locator('.anniversary-nav').isVisible(),false);
    release();
    await cold.waitForFunction(()=>document.body.dataset.presentationReady==='true');
    assert.equal(await cold.locator('#stageContainer').getAttribute('data-story-step'),'anniversary');
    assert.equal(await cold.locator('#anniversaryContinue').isVisible(),true);
    assert.equal(await cold.locator('.layer-stage-3d').isVisible(),false);
    await cold.reload();await cold.locator('#anniversaryOpening:visible').waitFor();
    assert.equal(await cold.locator('.layer-stage-3d').isVisible(),false);
    await cold.waitForFunction(()=>document.body.dataset.presentationReady==='true');
    const returnUrl=new URL(await cold.locator('#anniversaryScenarios').getAttribute('href'));
    assert.equal(returnUrl.searchParams.get('scenario'),'anniversary');
    await cold.click('#anniversaryScenarios');
    if(shared){
     await cold.waitForFunction(()=>document.body.dataset.presentationReady==='true'&&document.body.dataset.scenario==='anniversary');
     assert.equal(await cold.locator('#stageContainer').getAttribute('data-story-step'),'anniversary');
    }else{
     await cold.waitForFunction(()=>document.querySelector('#anniversaryScenario')?.getAttribute('aria-pressed')==='true');
    }
    console.log(`PASS no-flash ${width}x${height}, shared=${shared}: pre-init poster, delayed controller, reload and scenario return`);
   }finally{release();await cold.close();}
  }
  for(const [width,height] of [[320,480],[390,844],[844,390],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
   await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copiedScenario=text}});const RealAudio=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
   await page.goto(base+'/lic/bima-platinum/presentations.html?'+inputs+'&customerName=must-not-carry');
   assert.equal(await page.locator('.scenario-option').count(),2);
   assert.equal(await page.locator('#policyExampleAge').count(),0,'Choose a presentation before entering any details');
   await page.click('#anniversaryScenario');
   await page.locator('#policyExampleAge').waitFor();
   assert.equal(await page.locator('#anniversaryScenario').getAttribute('aria-pressed'),'true');
   await page.fill('#policyExampleBsa','305000');
   assert.equal(await page.locator('#startPresentation').getAttribute('aria-disabled'),'true');
   assert.equal(await page.locator('[data-share-action="copy"]').isDisabled(),true);
   await page.fill('#policyExampleBsa','1000000');
   const choice=await page.locator('#startPresentation').getAttribute('href');
   assert.equal(new URL(choice).searchParams.get('age'),'35');assert.equal(new URL(choice).searchParams.has('customerName'),false);
   assert.equal(new URL(choice).searchParams.get('view'),'shared');
   await page.click('[data-share-action="copy"]');
   assert.equal(await page.evaluate(()=>window.copiedScenario),choice,'Present and Share use exactly the same selected plan');
   if(width===390)await page.screenshot({path:out+'/chooser.png',fullPage:true});
   await page.click('#startPresentation');
   await page.locator('#anniversaryOpening:visible').waitFor();
   await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');
   assert.equal(await page.locator('body').getAttribute('data-scenario'),'anniversary');
   assert.equal(await page.locator('#anniversaryVideo').evaluate(v=>v.paused),true,'Reduced motion waits for deliberate playback');
   const stage=await page.locator('#stageContainer').boundingBox();assert.ok(stage.height<=height+1&&stage.width<=width+1);
   await page.locator('#anniversaryVideo').evaluate(v=>v.play());
   await page.waitForFunction(()=>document.querySelector('#anniversaryVideo').readyState>=2);
   const media=await page.locator('#anniversaryVideo').evaluate(v=>({duration:v.duration,w:v.videoWidth,h:v.videoHeight}));
   assert.ok(Math.abs(media.duration-20.6)<.1);assert.equal(media.w,1080);assert.equal(media.h,1920);
   assert.equal(await page.locator('.lic-share-trigger:visible').count(),1);
   const shared=choice;
   await page.locator('#anniversaryVideo').evaluate(v=>{v.currentTime=v.duration-.05;return v.play();});
   await page.waitForFunction(()=>document.querySelector('#stageContainer').dataset.storyStep==='4');
   assert.equal(await page.locator('#anniversaryOpening').isVisible(),false);
   assert.equal(await page.locator('#policyExampleAge').count(),0);
   assert.match(await page.locator('#policyExampleSelection').innerText(),/Age 35.*Pay for 12/s);
   await page.locator('.anniversary-reveal-couple').evaluate(img=>img.decode());
   if(width===390)await page.screenshot({path:out+'/anniversary-reveal.png'});
   await page.waitForFunction(()=>window.testAudios.at(-1).src.endsWith('anniversary-reveal-limited.mp3')&&Number.isFinite(window.testAudios.at(-1).duration));
   assert.match(await page.locator('#sceneTwoDialogueBtn').getAttribute('title'),/limited-period.*इकतीस मार्च.*दो हज़ार सत्ताईस/s);
   assert.doesNotMatch(await page.locator('#sceneTwoDialogueBtn').getAttribute('title'),/budget|plan चुन|तय करें/);
   await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.05;return a.play();});
   await page.waitForFunction(()=>document.querySelector('#stageContainer').dataset.storyStep==='5');
   assert.equal(await page.locator('#policyExampleSelection input,#policyExampleSelection select').count(),0,'No choice interrupts the reveal');
   assert.match(await page.evaluate(()=>window.testAudios.at(-1).src),/anniversary-premium-explained.mp3$/);
   assert.doesNotMatch(await page.locator('#anniversaryGoalContext').innerText(),/budget|तय करें|plan चुन/);
   await page.waitForFunction(()=>window.testAudios.at(-1).src.endsWith('anniversary-premium-explained.mp3')&&Number.isFinite(window.testAudios.at(-1).duration));
   await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.05;return a.play();});
   await page.waitForFunction(()=>window.testAudios.at(-1).src.endsWith('ga-simple.mp3'));
   await page.click('#previewDismissBtn');await page.click('#previewDismissBtn');await page.locator('#anniversaryOpening:visible').waitFor();
   await page.click('#anniversaryContinue');await page.click('#sceneTwoNextBtn');
   assert.equal(await page.locator('.anniversary-journey-art').isVisible(),true);
   assert.equal(await page.locator('#journeyAdvisorExplain').isVisible(),false);
   await page.click('[data-journey-step="1"]');
   assert.equal(await page.locator('.journey-ga-percent').textContent(),'8%');
   assert.match(await page.locator('.journey-ga-amount').textContent(),/9,15,096/);
   assert.match(await page.locator('.journey-ga-focus').textContent(),/total Annualized.*Premiums paid so far/s);
   if(width===390)await page.screenshot({path:out+'/anniversary-ga.png'});
   await page.click('[data-journey-step="2"]');
   assert.match(await page.locator('#anniversaryGoalContext').innerText(),/1,00,000.*12–24.*47/s);
   await page.click('[data-journey-step="3"]');
   assert.match(await page.locator('#anniversaryGoalContext').innerText(),/7,00,000.*17.*52/s);
   if(width===390)await page.screenshot({path:out+'/booster-context.png'});
   await page.click('#previewDismissBtn');await page.click('#policyCalculatorLink');
   assert.equal(new URL(page.url()).searchParams.get('scenario'),'anniversary');
   await page.locator('#benefitSummary article').first().waitFor();
   assert.match(await page.locator('#benefitSummary').innerText(),/19,15,096/);
   await page.click('#presentationLink');await page.locator('#anniversaryOpening:visible').waitFor();
   const cold=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),auth=[];
   cold.on('request',r=>{if(/firebase|firestore|identitytoolkit/.test(r.url()))auth.push(r.url());});
   await cold.goto(shared);await cold.locator('#anniversaryOpening:visible').waitFor();
   assert.equal(await cold.locator('.lic-share-trigger:visible').count(),1);
   await cold.click('#anniversaryContinue');assert.equal(await cold.locator('#policyExampleSelection input,#policyExampleSelection select').count(),0);
   assert.match(await cold.locator('#policyExampleSelection').innerText(),/1,46,650/);
   await cold.click('#policyCalculatorLink');await cold.locator('#benefitSummary').waitFor();
   assert.equal(new URL(cold.url()).searchParams.get('scenario'),'anniversary');assert.deepEqual(auth,[]);
   assert.deepEqual(errors,[]);await cold.close();await page.close();
   console.log(`PASS ${width}x${height}: chooser, real opening, automatic handoff, Back, selected amounts, share, calculator and public access`);
  }
  const business=await browser.newPage({reducedMotion:'reduce'}),filmRequests=[];
  business.on('request',r=>{if(r.url().includes('anniversary-opening.mp4'))filmRequests.push(r.url());});
  await business.goto(base+'/lic/bima-platinum/index.html?scenario=business');
  await business.waitForFunction(()=>document.body.dataset.presentationReady==='true');await business.locator('#ctaForwardBtn').waitFor();assert.equal(await business.locator('#stageContainer').getAttribute('data-story-step'),'1');assert.deepEqual(filmRequests,[]);await business.close();
  // Check native video decoding, exact audio timing, benefits and reverse seeking in the real export adapter.
  const exportPage=await browser.newPage({viewport:{width:390,height:844}}),exportErrors=[];
  exportPage.on('pageerror',e=>exportErrors.push(e.message));
  await exportPage.goto(base+'/lic/bima-platinum/calculator.html?'+inputs+'&scenario=anniversary');
  const metadata=await exportPage.evaluate(async()=>{
   const module=await import('./video.mjs?v=6');
   window.scenarioPrepared=await module.preparePlanVideo({age:35,ppt:12,term:25,bsa:1000000,mode:'yearly',channel:'agent',existing:false},{requireEncoding:false});
   const p=window.scenarioPrepared;
   const initialPage=p.frame.contentDocument.querySelector('#stageContainer').dataset.storyStep;
   const canvas=document.createElement('canvas');canvas.width=p.width;canvas.height=p.height;
   await p.draw(3,canvas);await p.draw(21,canvas);await p.draw(9,canvas);
   return{initialPage,width:p.width,height:p.height,duration:p.timeline.duration,scenes:p.manifest.scenes.map(s=>({id:s.id,start:s.startSeconds,duration:s.durationSeconds})),clips:p.audioTracks.map(c=>({start:c.startSeconds,duration:c.durationSeconds})),maturity:p.result.maturity};
  });
  assert.equal(metadata.initialPage,'4','Anniversary export also initializes without the Business scene');
  assert.equal(metadata.scenes[0].id,'bima-anniversary-opening');assert.equal(metadata.scenes[1].id,'bima-story-reveal');
  assert.equal(metadata.clips.length,10);assert.equal(metadata.maturity,1915096);assert.ok(Math.abs(metadata.scenes[0].duration-20.6)<.1);
  const currentRecordings=JSON.parse(fs.readFileSync('lic/bima-platinum/assets/audio/anniversary-theme-recordings.json'));
  for(const [id,sceneId] of [['reveal','bima-story-reveal'],['premium','bima-premium']]){
   const scene=metadata.scenes.find(s=>s.id===sceneId),recording=currentRecordings.find(r=>r.id===id);
   assert.ok(Math.abs(scene.duration-recording.durationSeconds)<.1,'Native export decodes the replacement '+id+' recording');
  }
  assert.deepEqual(metadata.scenes.slice(-3).map(s=>s.id),['bima-booster-choice-due','bima-booster-choice-grow','bima-booster-choice-finish']);
  assert.equal(metadata.scenes[1].start,metadata.clips[0].duration);assert.deepEqual(exportErrors,[]);
  fs.writeFileSync(out+'/export-metadata.json',JSON.stringify(metadata,null,2));
  for(const id of ['bima-story-reveal','bima-additions','bima-income']){
   const frame=await exportPage.evaluate(async id=>{
    const p=window.scenarioPrepared,s=p.manifest.scenes.find(s=>s.id===id),canvas=document.createElement('canvas');
    canvas.width=p.width;canvas.height=p.height;await p.draw(s.startSeconds+2,canvas);return canvas.toDataURL('image/png');
   },id);
   fs.writeFileSync(`${out}/native-${id}.png`,Buffer.from(frame.split(',')[1],'base64'));
  }
  await exportPage.evaluate(()=>window.scenarioPrepared.dispose());await exportPage.close();console.log('PASS native export: anniversary video decoded with audio; product reveal/benefits follow; reverse seek verified');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
