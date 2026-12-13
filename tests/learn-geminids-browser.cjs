const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..'),out=path.join(root,'.test-output/geminids');
fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{try{const route=new URL(req.url,'http://localhost').pathname.replace(/^\/invincible/,''),file=path.resolve(root,'.'+(route.endsWith('/')?route+'index.html':route));if(!file.startsWith(root+path.sep))throw Error('path');const bytes=fs.readFileSync(file);res.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.mp3':'audio/mpeg','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const a=Number(range[1]),b=range[2]?Math.min(Number(range[2]),bytes.length-1):bytes.length-1;res.writeHead(206,{'Content-Range':`bytes ${a}-${b}/${bytes.length}`,'Content-Length':b-a+1});res.end(bytes.subarray(a,b+1));}else{res.setHeader('Content-Length',bytes.length);res.end(bytes);}}catch{res.writeHead(404).end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/invincible/learn/';
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.rates=[];const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){rates.push(this.playbackRate);return original.call(this);};});
 await page.goto(base+'?subject=geography');await page.getByRole('link',{name:'Open Geminids meteor shower'}).click();
 await page.waitForFunction(()=>document.querySelector('#lesson').dataset.motionEngine==='hyperframes-gsap');
 await page.waitForFunction(()=>document.querySelector('#lesson').dataset.scene==='hook');
 if(await page.locator('#lesson').getAttribute('data-playing')==='true')await page.getByRole('button',{name:'Pause narration'}).click();
 for(const [width,height] of [[320,568],[390,844],[430,932],[768,1024],[1440,900]]){
  await page.setViewportSize({width,height});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1),'No overflow at '+width);
  const canvas=await page.locator('#gemCanvas').boundingBox();assert.ok(canvas.height>0&&canvas.width<=width&&Math.abs(canvas.width/canvas.height-9/16)<.015,'Portrait aspect preserved');
 }
 await page.setViewportSize({width:390,height:844});
 const timeline=await page.evaluate(async()=>{const m=await import('./geography/geminids/player.js?v=2026121303');return m.timeline.beats.map(b=>({id:b.id,start:b.startSeconds,duration:b.durationSeconds}));});
 const canvas=page.locator('#gemCanvas');
 for(let i=0;i<timeline.length;i++){
  await page.locator('.gem-step').nth(i).click();
  await page.waitForFunction(id=>document.querySelector('#lesson').dataset.scene===id,timeline[i].id);
  const a=timeline[i].start+timeline[i].duration*.72;
  const slider=page.locator('#gemSeek');await slider.evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},a);
  await page.waitForFunction(v=>Math.abs(Number(document.querySelector('#lesson').dataset.playhead)-v)<.04,a);
  await page.screenshot({path:path.join(out,`scene-${i+1}.png`)});
  if(timeline[i].id==='heat'){const hot=timeline[i].start+timeline[i].duration*.40;await slider.evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},hot);await page.waitForFunction(v=>Math.abs(Number(document.querySelector('#lesson').dataset.playhead)-v)<.04,hot);await page.screenshot({path:path.join(out,'heat-close-pass.png')});}
 }
 await page.getByRole('button',{name:'Restart'}).click();await page.waitForFunction(()=>document.querySelector('#lesson').dataset.playing==='true');
 await page.waitForFunction(()=>Number(document.querySelector('#lesson').dataset.playhead)>0.3);
 await page.getByRole('button',{name:'Pause narration'}).click();
 assert.equal(await page.locator('#lesson').getAttribute('data-playing'),'false');
 const frozen=await canvas.evaluate(c=>c.toDataURL());await page.waitForTimeout(180);assert.equal(await canvas.evaluate(c=>c.toDataURL()),frozen);
 assert.ok(await page.evaluate(()=>rates.length>0&&rates.every(r=>r===1)));
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({viewportChecks:5,sceneScreenshots:timeline.length,deterministicMotion:true,originalPlaybackRate:true,errors}));
 // Test the native encoder for one representative scene. Full export is explicit.
 if(process.env.GEMINIDS_EXPORT){
  const name=process.env.GEMINIDS_EXPORT==='full'?'Geminids-Learn-2026.mp4':'Geminids-sample.mp4';
  const result=await page.evaluate(async(full)=>{const m=await import('./geography/geminids/player.js?v=2026121303');const b=await m.exportGeminids({first:full?0:2,count:full?m.timeline.beats.length:1});const ar=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<ar.length;i+=16384)s+=String.fromCharCode(...ar.subarray(i,i+16384));return btoa(s);},process.env.GEMINIDS_EXPORT==='full');fs.writeFileSync(path.join(out,name),Buffer.from(result,'base64'));console.log('Encoded '+name);
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
