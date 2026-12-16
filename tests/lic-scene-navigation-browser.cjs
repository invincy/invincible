const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=process.cwd(),out='.test-output/lic-scene-navigation';fs.mkdirSync(out,{recursive:true});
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
 const bima='?view=shared&age=35&ppt=12&term=25&bsa=1000000&mode=monthly&channel=online&existing=true';
 const variants=[
  ['business','/lic/bima-platinum/index.html'+bima,'p1',11],
  ['anniversary','/lic/bima-platinum/index.html'+bima+'&scenario=anniversary','opening',9],
  ['goals','/lic/jeevan-utsav/index.html?view=shared&age=35&ppt=10&bsa=1000000&mode=flexi&lang=hi',0,5],
  ['choice','/lic/jeevan-utsav/income-choice.html?view=shared&age=35&ppt=10&bsa=1000000&strategy=annual&build=3&draw=100000&lump=200000&lang=gu',0,6],
  ['lakshya','/lic/jeevan-lakshya/index.html?view=shared&age=35&term=25&sa=200000&goal=Education','preview',8]
 ];
 try{
 for(const [width,height] of [[320,480],[390,844],[844,390],[1440,900]]){
  for(const [name,url,initial,count] of variants){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort());
   await page.addInitScript(()=>{window.testAudios=[];const RealAudio=window.Audio;window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
   await page.goto(base+url);const strip=page.locator('.lic-scene-navigation:visible');await strip.waitFor();
   assert.equal(await strip.count(),1,name);assert.equal(await strip.locator('button').count(),count,name);
   assert.equal(await strip.locator('[aria-current="step"]').getAttribute('data-scene-id'),String(initial));
   if(width===390&&name==='anniversary')await page.screenshot({path:out+'/anniversary-opening.png'});
   async function jump(id){await page.locator(`.lic-scene-navigation:visible [data-scene-id="${id}"]`).click();await page.waitForFunction(id=>document.querySelector('.lic-scene-navigation:not([hidden]) [aria-current="step"][data-scene-id="'+id+'"]'),String(id));}
   const ids=await strip.locator('button').evaluateAll(buttons=>buttons.map(b=>b.dataset.sceneId));
   await strip.locator('button').first().press('ArrowRight');
   assert.equal(await page.locator('.lic-scene-navigation:visible [aria-current="step"]').evaluate(el=>el===document.activeElement),true,'keyboard focus follows a scene across footer containers');

   for(const id of [ids[4],ids[1],ids.at(-1),ids[2]]){await jump(id);assert.equal(await page.locator('.lic-scene-navigation:visible [aria-current="step"]').count(),1);
    const box=await page.locator('.lic-scene-navigation:visible [aria-current="step"]').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,JSON.stringify({name,id,width,height,box}));
   }
   const geometry=await page.locator('.lic-scene-navigation:visible').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,height:r.height,width:innerWidth,vh:innerHeight};});
   assert.ok(geometry.x>=0&&geometry.right<=width+1&&geometry.bottom<=height+1&&geometry.y>=0,JSON.stringify({name,width,height,geometry}));
   assert.ok(await page.locator('.lic-scene-navigation:visible button').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().height>=44)),name);
   await page.mouse.move(0,0);
   const rail=await page.locator('.lic-scene-navigation:visible').evaluate(el=>{
    const buttons=[...el.querySelectorAll('button')];return {
     allNumbers:buttons.every(b=>getComputedStyle(b.querySelector('span')).display!=='none'),
     sameWidth:Math.max(...buttons.map(b=>b.getBoundingClientRect().width))-Math.min(...buttons.map(b=>b.getBoundingClientRect().width))<1,
     inactiveFaded:buttons.filter(b=>b.getAttribute('aria-current')!=='step').every(b=>{const opacity=+getComputedStyle(b.querySelector('span')).opacity;return opacity>0&&opacity<.6;}),
     activePlain:getComputedStyle(buttons.find(b=>b.getAttribute('aria-current')==='step')).backgroundColor==='rgba(0, 0, 0, 0)',
     thinLine:getComputedStyle(el,'::before').height==='1px'
    };
   });
   assert.deepEqual(rail,{allNumbers:true,sameWidth:true,inactiveFaded:true,activePlain:true,thinLine:true},name+' quiet progress rail');
   await page.locator('.lic-scene-navigation:visible [aria-current="step"]').press('ArrowLeft');
   assert.equal(await page.locator('.lic-scene-navigation:visible [aria-current="step"]').getAttribute('data-scene-id'),ids[1]);
   if(width===390)await page.screenshot({path:out+'/'+name+'.png'});
   assert.deepEqual(errors,[],name);await page.close();
  }
  console.log(`PASS ${width}x${height}: all five variants, forward/back/direct jumps, keyboard, active scene and footer bounds`);
 }
 // Routes also follow Regular/Flexi strategy and author-only setup without exposing shared settings.
 for(const [name,url,count] of [
  ['Regular Income','/lic/jeevan-utsav/income-choice.html?view=shared&age=35&ppt=10&bsa=1000000&strategy=regular&lang=hi',5],
  ['Reserve','/lic/jeevan-utsav/income-choice.html?view=shared&age=35&ppt=10&bsa=1000000&strategy=reserve&build=3&draw=100000&lump=200000&lang=hi',6],
  ['Regular Goals','/lic/jeevan-utsav/index.html?view=shared&age=35&ppt=10&bsa=1000000&mode=regular&lang=gu',5],
  ['Author Lakshya','/lic/jeevan-lakshya/index.html',9],
  ['Author Goals','/lic/jeevan-utsav/index.html?lang=hi',5]
 ]){
  const page=await browser.newPage({viewport:{width:320,height:480},reducedMotion:'reduce'});await page.goto(base+url);
  if(name==='Author Lakshya')await page.locator('#openPreviewBtn').click();if(name==='Author Goals')await page.locator('#startGoals').click();
  const strip=page.locator('.lic-scene-navigation:visible');await strip.waitFor();assert.equal(await strip.locator('button').count(),count);
  for(const at of [count-1,0]){await strip.locator('button').nth(at).click();const current=page.locator('.lic-scene-navigation:visible [aria-current="step"]');assert.equal(await current.innerText(),String(at+1));const b=await current.boundingBox();assert.ok(b.x>=0&&b.x+b.width<=321&&b.y+b.height<=481,JSON.stringify({name,b}));}
  console.log('PASS '+name+': correct route, last/first jump and active button bounds');await page.close();
 }
 // Real media endings own automatic handoffs, including the previously manual Booster boundary.
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.addInitScript(()=>{window.testAudios=[];const RealAudio=window.Audio;window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
 async function jump(id){await page.locator(`.lic-scene-navigation:visible [data-scene-id="${id}"]`).click();}
 async function finishAudio(selector){
  await page.waitForFunction(selector=>{const a=selector?document.querySelector(selector):window.testAudios.findLast(a=>!a.paused);return a&&Number.isFinite(a.duration)&&a.duration>0&&!a.paused;},selector);
  await page.evaluate(selector=>{const a=selector?document.querySelector(selector):window.testAudios.findLast(a=>!a.paused);a.currentTime=Math.max(0,a.duration-.06);},selector);
 }
 for(const scenario of ['business','anniversary']){
  await page.goto(base+'/lic/bima-platinum/index.html'+bima+'&scenario='+scenario);await jump('j2');
  for(const id of ['j3','j4','p6']){await finishAudio();await page.locator('.lic-scene-navigation:visible [aria-current="step"][data-scene-id="'+id+'"]').waitFor();}
  assert.equal(await page.locator('#boosterPage').getAttribute('data-phase'),'due');
  await finishAudio();await page.waitForFunction(()=>document.querySelector('#boosterPage').dataset.phase==='grow');
  await finishAudio();await page.waitForFunction(()=>document.querySelector('#boosterPage').dataset.phase==='finish');
  await finishAudio();await page.waitForFunction(()=>document.querySelector('#boosterPage').dataset.complete==='true');
  assert.equal(await page.evaluate(()=>window.testAudios.filter(a=>!a.paused&&!a.ended).length),0);
  await page.locator('dialog.plan-explorer[open]').waitFor();assert.equal(await page.locator('.explorer-topic').count(),5);await page.keyboard.press('Escape');
  await jump('j0');await page.locator('#journeyPlayPause').click();const active=await page.locator('.lic-scene-navigation:visible [aria-current="step"]').getAttribute('data-scene-id');await page.waitForTimeout(500);assert.equal(await page.locator('.lic-scene-navigation:visible [aria-current="step"]').getAttribute('data-scene-id'),active);
  console.log('PASS '+scenario+': real Income → Booster → Maturity → Booster choices, all three recordings, pause and revisit');
 }
 for(const [name,url,from,to,audio] of [['goals',variants[2][1],3,4,'#voiceAudio'],['choice',variants[3][1],1,2,'#choiceAudio']]){
  await page.goto(base+url);await jump(from);await finishAudio(audio);await page.locator('.lic-scene-navigation:visible [aria-current="step"][data-scene-id="'+to+'"]').waitFor();console.log('PASS '+name+': real recording automatically advances the strip');
 }
 await page.goto(base+variants[4][1]);await jump('benefit3');
 await finishAudio('#storyNarration');await page.waitForFunction(()=>document.querySelector('#stageContainer').dataset.voiceCue==='family.maturity');
 await finishAudio('#storyNarration');await page.locator('.lic-scene-navigation:visible [aria-current="step"][data-scene-id="closing"]').waitFor();
 await finishAudio('#storyNarration');await page.locator('.lic-scene-navigation:visible [aria-current="step"][data-scene-id="details"]').waitFor();
 console.log('PASS Lakshya: real final benefit → closing → details without another tap');await page.close();
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
