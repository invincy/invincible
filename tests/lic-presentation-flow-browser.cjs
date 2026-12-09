const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=process.cwd(),out='.test-output/lic-presentation-flow';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=range?+range[1]:0,end=range&&range[2]?Math.min(+range[2],size-1):size-1;
 const headers={'Content-Type':({'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.mp4':'video/mp4','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--autoplay-policy=no-user-gesture-required']});
 try{
 for(const [width,height] of [[320,480],[390,844],[844,390],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copiedPresentation=text}});
   Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.sharedPresentation=data});
  });
  await page.goto(base+'/lic/bima-platinum/presentations.html');
  assert.equal(await page.locator('#scenarioChoice').isVisible(),true);assert.equal(await page.locator('#policyExampleAge').count(),0);
  if(width===390)await page.screenshot({path:out+'/bima-choose.png'});
  await page.click('#anniversaryScenario');await page.locator('#policyExampleAge').waitFor();
  await page.selectOption('#policyExampleAge','35');await page.selectOption('#policyExamplePpt','12');await page.selectOption('#policyExampleTerm','25');await page.fill('#policyExampleBsa','1000000');await page.selectOption('#policyExampleMode','monthly');await page.selectOption('#policyExampleChannel','online');await page.check('#policyExampleExisting');
  const anniversary=await page.locator('#startPresentation').getAttribute('href');await page.click('[data-share-action="copy"]');assert.equal(await page.evaluate(()=>window.copiedPresentation),anniversary);
  await page.goBack();await page.locator('#scenarioChoice').waitFor({state:'visible'});assert.equal(await page.locator('#policyExampleAge').isVisible(),false);
  await page.goForward();await page.locator('#scenarioSetup').waitFor({state:'visible'});assert.equal(await page.locator('#policyExampleAge').inputValue(),'35');
  await page.click('#changeScenario');await page.locator('#scenarioChoice').waitFor({state:'visible'});await page.click('#businessScenario');
  assert.equal(await page.locator('#policyExampleBsa').inputValue(),'1000000');assert.equal(await page.locator('#policyExampleMode').inputValue(),'monthly');
  await page.fill('#policyExampleBsa','305000');assert.equal(await page.locator('#startPresentation').getAttribute('aria-disabled'),'true');assert.equal(await page.locator('[data-share-action="copy"]').isDisabled(),true);
  await page.fill('#policyExampleBsa','1000000');const business=await page.locator('#startPresentation').getAttribute('href');await page.reload();await page.locator('#policyExampleAge').waitFor();assert.equal(await page.locator('#policyExampleAge').inputValue(),'35');
  if(width===390)await page.screenshot({path:out+'/bima-details.png',fullPage:true});
  async function reshare(expected){
   const trigger=page.locator('.lic-share-trigger:visible');await trigger.waitFor();assert.equal(await trigger.count(),1);
   const b=await trigger.boundingBox();assert.ok(b.width>=44&&b.height>=44&&b.x>=0&&b.x+b.width<=width,JSON.stringify({width,height,b}));
   await trigger.click();assert.equal(await page.locator('.lic-share-dialog').getAttribute('data-readonly'),'true');
   assert.equal(await page.locator('.lic-share-form').count(),0);assert.equal(await page.locator('.lic-share-dialog input:not([readonly]),.lic-share-dialog select,[data-video="create"]').count(),0);
   await page.click('[data-share-action="copy"]');assert.equal(await page.evaluate(()=>window.copiedPresentation),expected);
   await page.click('[data-share-action="share"]');assert.equal(await page.evaluate(()=>window.sharedPresentation.url),expected);
   await page.click('.lic-share-close');
  }
  for(const [scenario,url] of [['anniversary',anniversary],['business',business]]){
   await page.goto(url);await page.waitForFunction(()=>document.body.dataset.presentationReady==='true');await reshare(url);
   if(scenario==='anniversary')await page.click('#anniversaryContinue');else{await page.click('#storyModeToggleOne');await page.click('#ctaForwardBtn');await page.click('#sceneTwoNextBtn');await page.click('#sceneTwoNextBtn');}
   await reshare(url);await page.click('#sceneTwoNextBtn');await reshare(url);
   await page.click('[data-journey-step="4"]');await page.click('#sceneTwoNextBtn');await page.click('#sceneTwoNextBtn');await reshare(url);
  }
  await page.goto(base+'/lic/jeevan-utsav/presentations.html?lang=gu');assert.equal(await page.locator('.presentation-card').count(),2);
  await page.click('#incomePresentation');await page.locator('#choiceSetup').waitFor();await page.fill('#setupForm [name="age"]','35');await page.fill('#setupForm [name="bsa"]','1000000');
  await page.click('#choiceQuickShare');const choice=await page.evaluate(()=>window.sharedPresentation.url);assert.equal(new URL(choice).searchParams.get('bsa'),'1000000');assert.equal(new URL(choice).pathname, '/lic/jeevan-utsav/income-choice.html');
  await page.click('#startChoice');await page.click('#choiceQuickShare');assert.equal(await page.evaluate(()=>window.sharedPresentation.url),choice);
  await page.goto(choice);await page.locator('#choiceQuickShare').waitFor();assert.equal(await page.locator('#editProfile').isVisible(),false);await page.click('#choiceQuickShare');assert.equal(await page.evaluate(()=>window.sharedPresentation.url),choice);
  const goals=base+'/lic/jeevan-utsav/index.html?view=shared&age=35&ppt=10&bsa=1000000&mode=flexi&lang=gu';await page.goto(goals);await reshare(goals);
  assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${width}x${height}: presentation-first setup, Back/Forward, retained inputs and sharing in all four presentations`);
 }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
