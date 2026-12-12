// Mobile guide interactions only; no account, narration, media or export work.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{try{const route=new URL(req.url,'http://localhost').pathname;const file=path.resolve(root,'.'+(route.endsWith('/')?route+'index.html':route));if(!file.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/html');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}});
(async()=>{let browser;try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  let fullscreen=null;window.fullscreenCalls=0;window.lockCalls=0;window.pauses=0;
  Object.defineProperty(document,'fullscreenEnabled',{configurable:true,get:()=>true});
  Object.defineProperty(document,'fullscreenElement',{configurable:true,get:()=>fullscreen});
  Element.prototype.requestFullscreen=async function(){window.fullscreenCalls++;fullscreen=this;document.dispatchEvent(new Event('fullscreenchange'));};
  document.exitFullscreen=async()=>{fullscreen=null;document.dispatchEvent(new Event('fullscreenchange'));};
  screen.orientation.lock=async()=>{window.lockCalls++;throw new DOMException('Manual rotation required','NotSupportedError');};
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/learn/');
 const guide=page.locator('#mobileView');await guide.waitFor({state:'visible'});assert.match(await guide.textContent(),/Turn your phone sideways/);assert.equal(await guide.getAttribute('data-portrait'),'true');
 await guide.getByRole('button',{name:'Enter fullscreen',exact:true}).click();assert.equal(await page.evaluate(()=>fullscreenCalls),1);assert.equal(await page.evaluate(()=>lockCalls),1);assert.equal(await guide.isVisible(),true,'Manual rotation remains explicit if orientation locking is unavailable');
 await page.setViewportSize({width:844,height:390});await guide.waitFor({state:'hidden'});
 await page.locator('#fullscreen').click();await guide.waitFor({state:'visible'});assert.equal(await guide.getAttribute('data-portrait'),'false');assert.match(await guide.textContent(),/larger map/);
 await guide.getByRole('button',{name:'Not now',exact:true}).click();await guide.waitFor({state:'hidden'});
 await page.setViewportSize({width:390,height:844});await guide.waitFor({state:'visible'});
 await page.evaluate(async()=>{const {mountMobileView}=await import('/learn/mobile-view.js');window.guideControl=mountMobileView({root:document.querySelector('#mobileView'),presentation:document.querySelector('.presentation'),fullscreenButton:document.querySelector('#fullscreen'),onPortrait:()=>window.pauses++});});assert.ok(await page.evaluate(()=>pauses)>0,'Portrait guidance pauses the owner controller');
 await page.evaluate(()=>{Object.defineProperty(document,'fullscreenEnabled',{configurable:true,get:()=>false});window.dispatchEvent(new Event('resize'));});assert.equal(await guide.locator('[data-view-fullscreen]').isVisible(),false);assert.match(await guide.textContent(),/Fullscreen is unavailable/);
 await guide.getByRole('button',{name:'Continue in browser',exact:true}).click();await guide.waitFor({state:'hidden'});
 await page.setViewportSize({width:1440,height:900});await guide.waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);console.log('Mobile guide passed: portrait prompt, fullscreen tap, manual rotation fallback, landscape dismissal, unavailable fullscreen and desktop isolation.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}})().catch(error=>{console.error(error);process.exitCode=1;});
