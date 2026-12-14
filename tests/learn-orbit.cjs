const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.setDefaultTimeout(4500);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=process.env.LEARN_URL||'https://learn.test/learn/index.html';
 if(!process.env.LEARN_URL){
  const fs=require('node:fs'),path=require('node:path');
  await page.route('https://learn.test/**',route=>{
   let file=new URL(route.request().url()).pathname;
   if(file.endsWith('/'))file+='index.html';
   const local=path.join(__dirname,'..',file);
   if(file.endsWith('.mp4')){
    const buffer=fs.readFileSync(local),size=buffer.length;
    const range=route.request().headers().range?.match(/bytes=(\d+)-(\d*)/);
    const start=Number(range?.[1]||0),end=Number(range?.[2]||size-1);
    const headers={'Accept-Ranges':'bytes','Content-Length':String(end-start+1)};
    if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
    return route.fulfill({status:range?206:200,headers,contentType:'video/mp4',body:buffer.subarray(start,end+1)});
   }
   return fs.existsSync(local)?route.fulfill({path:local}):route.fulfill({status:404});
  });
 }
 await page.goto(url+'?subject=geography');
 await page.click('#orbitTopic');
 await page.waitForSelector('#start');
 const snap=async name=>{if(process.env.SHOTS)await page.screenshot({path:name+'.png'})};
 await snap('home');
 const click=id=>page.click('#'+id);
 await click('start');
 await page.waitForFunction(()=>document.querySelector('video').currentTime>.15);
 await click('cc');
 await page.waitForFunction(()=>document.querySelector('video').textTracks[0].cues?.length===22);
 await click('explore');
 const set=v=>page.locator('#range').fill(String(v));
 const info=()=>page.innerText('#explain');
 await set(3);assert.match(await info(),/1 more/);
 await click('next');await set(32);await page.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-32)<.12);
 await click('next');await snap('lab');await set(2.40);assert.match(await info(),/meets Earth/);
 await set(2.41);assert.match(await info(),/ellipse/);
 await set(3.87);assert.match(await info(),/near-circle/);
 await click('next');assert.match(await info(),/11.97/);
 await set(400);assert.match(await info(),/7.67/);
 await click('next');assert.match(await info(),/67.38/);
 for(const [width,height] of [[320,568],[844,390],[1366,768]]){
 await page.setViewportSize({width,height});
 assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.body.scrollHeight<=innerHeight&&document.querySelector('canvas').clientHeight>90));
 }
 await click('watch');await page.waitForFunction(()=>document.querySelector('video').currentTime>=64.6);
 await click('menu');await click('overview');await page.click('#chapters button:nth-child(3)');
 await page.waitForFunction(()=>document.querySelector('video').currentTime>=40.48);
 await click('replay');assert.deepEqual(errors,[]);console.log('Orbit lesson OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});