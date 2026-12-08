const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const http=require('node:http');
const path=require('node:path');
let base=process.env.LIC_PREVIEW_URL;
const windowsChrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath=process.env.CHROMIUM_EXECUTABLE || (fs.existsSync(windowsChrome)?windowsChrome:chromium.executablePath());
const out='.test-output/lic-opening';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const server=base?null:http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
  const file=path.resolve(process.cwd(),'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(process.cwd()+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  const size=fs.statSync(file).size;
  const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.webp':'image/webp','.svg':'image/svg+xml'};
  const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes'};
  const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
  const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
  if(range) headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  headers['Content-Length']=end-start+1;
  res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
 });
 if(server){await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}`;}
 const browser=await chromium.launch({headless:true,executablePath,args:['--autoplay-policy=no-user-gesture-required']});
 try {
  if(!process.env.LIC_LAYOUT_ONLY) {
   const auto=await browser.newPage({viewport:{width:390,height:844}});
   await auto.addInitScript(()=>{const RealAudio=window.Audio;window.testAudios=[];window.Audio=function(...args){const a=new RealAudio(...args);window.testAudios.push(a);return a;};});
   await auto.goto(`${base}/lic/bima-platinum/`);
   for(let step=1;step<=3;step++) {
    await auto.waitForFunction(step=>document.querySelector('#stageContainer').dataset.storyStep===String(step)&&document.querySelector('#storyChart').dataset.playback==='playing'&&Number.isFinite(window.testAudios[0].duration),step);
    if(step===2) {
     await auto.click('#storyModeToggle');
     assert.equal(await auto.locator('#storyModeToggle').innerText(),'Manual');
    }
    if(step===3) {
     const graph=await auto.locator('.balance-plot').evaluate(svg=>{
      const stable=svg.querySelector('.scenario-platinum'),market=svg.querySelector('.scenario-market');
      const end=stable.getPointAtLength(stable.getTotalLength());
      let lastDip=0;
      for(let i=0;i<=1000;i++){const p=market.getPointAtLength(market.getTotalLength()*i/1000);if(p.x>=285)lastDip=Math.max(lastDip,p.y);}
      return {end:end.y,lastDip};
     });
     assert.ok(Math.abs(graph.end-graph.lastDip)<2,'Gold ends at the final Share Market dip');
    }
    await auto.evaluate(()=>{const a=window.testAudios[0];a.currentTime=a.duration-.03;});
    if(step===2) {
     await auto.waitForFunction(()=>document.querySelector('#storyChart').dataset.playback==='idle');
     assert.equal(await auto.locator('#stageContainer').getAttribute('data-story-step'),'2');
     await auto.click('#storyModeToggle');
    }
    await auto.waitForFunction(step=>document.querySelector('#stageContainer').dataset.storyStep===String(step+1),step);
    assert.equal(await auto.evaluate(()=>window.testAudios.length),1,'Same audio element continues through scenes');
   }
   await auto.waitForFunction(()=>Number.isFinite(window.testAudios[0].duration)&&window.testAudios[0].src.endsWith('page4.mp3'));
   await auto.evaluate(()=>{const a=window.testAudios[0];a.currentTime=a.duration-.03;});
   await auto.waitForFunction(()=>document.querySelector('#storyChart').dataset.playback==='idle');
   assert.equal(await auto.locator('#stageContainer').getAttribute('data-story-step'),'4','Wait for the customer to finish setup');
   await auto.click('#sceneTwoNextBtn');
   await auto.waitForFunction(()=>document.querySelector('#stageContainer').dataset.storyStep==='5');
   assert.equal(await auto.locator('#stageContainer').getAttribute('data-story-step'),'5');
   await auto.waitForFunction(()=>document.querySelector('#journeyFinancialGraph svg'));
   assert.equal(await auto.locator('.journey-stage[aria-expanded="true"]').count(),1);
   assert.equal(await auto.evaluate(()=>window.testAudios.length),1,'Journey reuses the unlocked player');
   await auto.close();console.log('Real audio advances 1–4, waits for setup confirmation, then plays the journey with one player.');
  }
  if(!process.env.LIC_LAYOUT_ONLY) for(const [width,height] of [[320,568],[360,640],[390,844],[320,480],[1440,900]]) {
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    const RealAudio=window.Audio;
    window.testAudios=[];
    window.Audio=function(...args){const audio=new RealAudio(...args);window.testAudios.push(audio);return audio;};
   });
   await page.goto(`${base}/lic/bima-platinum/`);
   await page.click('#storyModeToggleOne');
   const chart=await page.locator('#storyChart').elementHandle();
   for(let step=1;step<=3;step++) {
    if(step===2) await page.click('#ctaForwardBtn');
    if(step===3) await page.click('#sceneTwoNextBtn');
    await page.waitForFunction(()=>Number.isFinite(window.testAudios.at(-1)?.duration));
    await page.waitForFunction(()=>document.querySelector('#storyChart').dataset.playback==='playing');
    await page.evaluate(()=>{window.testAudios.at(-1).playbackRate=.25;});
    const audio=await page.evaluate(step=>{
     const a=window.testAudios.at(-1);
     return {src:a.src,duration:a.duration,active:window.testAudios.filter(x=>!x.paused).length,oldReset:window.testAudios.slice(0,-1).every(x=>x.paused&&x.currentTime===0)};
    },step);
    assert.match(audio.src,new RegExp(`newpage${step}.mp3$`));
    assert.ok(audio.duration>(step===3?4:5) && audio.duration<10);
    assert.equal(audio.active,1); assert.ok(audio.oldReset);
    assert.ok(await chart.evaluate(e=>e===document.querySelector('#storyChart')));
    // Seek to the middle, then pause: the media clock and drawn portion hold.
    await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration*.55;});
    await page.waitForTimeout(80);
    const button=step===1?'#advisorAudioBtn':'#sceneTwoDialogueBtn';
    await page.click(button);
    await page.waitForFunction(()=>document.querySelector('#storyChart').dataset.playback==='paused');
    const reveal=await page.locator('#storyChart').evaluate(e=>Number(e.style.getPropertyValue('--narration-reveal')));
    await page.waitForTimeout(80);
    assert.equal(await page.locator('#storyChart').evaluate(e=>Number(e.style.getPropertyValue('--narration-reveal'))),reveal);
    assert.ok(reveal>0 && reveal<1);
    // A completed narration leaves the final state visible and replay starts over.
    await page.click(button);
    await page.evaluate(()=>{const a=window.testAudios.at(-1);a.currentTime=a.duration-.02;});
    await page.waitForFunction(()=>document.querySelector('#storyChart').dataset.playback==='idle');
    assert.equal(await page.locator('#storyChart').evaluate(e=>e.style.getPropertyValue('--narration-reveal')),'0');
    const geometry=await page.evaluate(step=>{
     const selectors=step===1?['#advisorAudioBtn','#ctaForwardBtn']:['#sceneTwoDialogueBtn','#sceneTwoNextBtn'];
     const controls=selectors.map(s=>{
      const e=document.querySelector(s),r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return {visible:r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,touch:r.height>=40,hit:e===hit||e.contains(hit)};
     });
     const plot=document.querySelector('.balance-plot').getBoundingClientRect();
     const chart=document.querySelector('#storyChart').getBoundingClientRect();
     const container=step===1?document.querySelector('#stageContainer'):document.querySelector('#stagePreviewModal');
     return {controls,plot:{width:plot.width,height:plot.height},chartBottom:chart.bottom,controlsTop:document.querySelector(selectors[0]).getBoundingClientRect().top,overflow:container.scrollHeight-container.clientHeight,pageOverflow:document.documentElement.scrollHeight-innerHeight};
    },step);
    assert.ok(geometry.controls.every(x=>x.visible&&x.touch&&x.hit),JSON.stringify({width,height,step,geometry}));
    // Floating audio may share vertical space with the graph, at its clear right edge.
    assert.ok(geometry.overflow<=1 && geometry.pageOverflow<=1,JSON.stringify({width,height,step,geometry}));
    if(step===3) {
     const visible=await page.locator('.scenario-line').evaluateAll(lines=>lines.map(e=>Number(getComputedStyle(e).opacity)));
     assert.ok(visible.every(n=>n>0));
     const legend=await page.locator('.platinum-label strong').innerText(); assert.equal(legend,'Stable Allocation');
    }
    await page.screenshot({path:`${out}/${width}x${height}-page${step}.png`});
    console.log(JSON.stringify({width,height,step,duration:audio.duration,geometry}));
   }
   await page.click('#sceneTwoDialogueBtn');
   assert.ok(await page.evaluate(()=>window.testAudios.at(-1).currentTime<1));
   await page.click('#previewDismissBtn');
   await page.waitForFunction(()=>window.testAudios.at(-1).src.endsWith('newpage2.mp3'));
   assert.ok(await page.evaluate(()=>window.testAudios.at(-1).currentTime<1));
   assert.deepEqual(errors,[]);
   await page.close();
  }
  // Page 4 selection and all five journey stages are exercised in lic-journey-browser.cjs.
  // Reproduce a phone/WebView whose layout viewport remains taller than its
  // visible screen. CSS vh/dvh alone cannot catch this mismatch.
  const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  await mobile.addInitScript(()=>{
   window.viewportMock=Object.assign(new EventTarget(),{height:760,width:390,offsetTop:24,offsetLeft:0,scale:1});
   Object.defineProperty(window,'visualViewport',{get:()=>window.viewportMock});
  });
  await mobile.goto(`${base}/lic/bima-platinum/`);
  await mobile.click('#storyModeToggleOne');
  await mobile.evaluate(()=>document.fonts.ready);
  for(let step=1;step<=5;step++) {
   if(step>1) await mobile.click(step===2?'#ctaForwardBtn':'#sceneTwoNextBtn');

   await mobile.locator(step===1?'#stageContainer':'#stagePreviewModal').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
   for(const [height,offsetTop,event] of [[760,24,'resize'],[640,12,'resize'],[480,0,'resize'],[760,32,'scroll']]) {
    await mobile.evaluate(({height,offsetTop,event})=>{Object.assign(window.viewportMock,{height,offsetTop});window.viewportMock.dispatchEvent(new Event(event));},{height,offsetTop,event});
    if(step>=4) await mobile.locator('#sceneTwoNextBtn').scrollIntoViewIfNeeded();
    if(step===4) {
     // Custom setup intentionally scrolls; every control must be reachable at
     // the real visible height, rather than shrinking the form into one frame.
     for(const selector of ['#sceneTwoDialogueBtn','#policyExampleAge','#policyExampleBsa','#policyExamplePpt','#policyExampleTerm','#policyExampleMode','#policyExampleChannel','#sceneTwoNextBtn']) {
      await mobile.locator(selector).scrollIntoViewIfNeeded();
      const bounds=await mobile.locator(selector).boundingBox();
      assert.ok(bounds.y>=offsetTop-.5&&bounds.y+bounds.height<=offsetTop+height+.5&&bounds.height>=44,JSON.stringify({selector,height,offsetTop,bounds}));
     }
    }
    const visible=await mobile.evaluate(step=>{
     const v=window.viewportMock,frame=document.querySelector('#deviceFrame').getBoundingClientRect();
     const controls=step===4?['#sceneTwoNextBtn']:[step===1?'#ctaForwardBtn':'#sceneTwoNextBtn',step===1?'#advisorAudioBtn':step===5?'#journeyPlayPause':'#sceneTwoDialogueBtn'];
     const bounds=controls.map(selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect();return {selector,top:r.top,bottom:r.bottom,height:r.height};});
     const container=step===1?document.querySelector('#stageContainer'):document.querySelector('#stagePreviewModal');
     return {frame:{top:frame.top,height:frame.height,bottom:frame.bottom},bounds,bottom:v.offsetTop+v.height,top:v.offsetTop,overflow:container.scrollHeight-container.clientHeight};
    },step);
    assert.equal(visible.frame.height,height);assert.equal(visible.frame.top,offsetTop);
    assert.ok(visible.bounds.every(r=>r.top>=visible.top&&r.bottom<=visible.bottom-(step<4?6:0)+.5),JSON.stringify({step,height,offsetTop,visible}));
    assert.ok(step>=4||visible.overflow<=1,JSON.stringify({step,height,offsetTop,visible}));
    await mobile.screenshot({path:`${out}/visible-${height}-${offsetTop}-page${step}.png`});
   }
  }
  await mobile.mouse.wheel(0,500);
  assert.equal(await mobile.evaluate(()=>window.scrollY),0);
  await mobile.close();console.log('All five pages respect mismatched and changing visible phone viewports.');
 } finally {await browser.close();if(server) await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
