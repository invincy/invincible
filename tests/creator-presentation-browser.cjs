// Real player, native map compositor and MP4 encoder; synthetic media/account only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.test-output/presentation');fs.mkdirSync(out,{recursive:true});
function wave(duration,frequency){const rate=48000,count=Math.round(duration*rate),bytes=Buffer.alloc(44+count*2);bytes.write('RIFF',0);bytes.writeUInt32LE(bytes.length-8,4);bytes.write('WAVEfmt ',8);bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*2,28);bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);bytes.write('data',36);bytes.writeUInt32LE(count*2,40);for(let i=0;i<count;i++)bytes.writeInt16LE(Math.round(Math.sin(i/rate*2*Math.PI*frequency)*12000),44+i*2);return bytes;}
const voices={voice:wave(6,440),insert:wave(1,880)};
const auth=`export const auth={currentUser:{uid:'fixture-owner'}};export const authReady=Promise.resolve();export async function observeAuth(callback){window.changeAccount=callback;callback(auth.currentUser);return()=>{};}`;
const media=`import {fixtureDraft} from '/tests/fixtures/presentation.js';export function createMediaClient(account){window.mediaCalls??=[];return{async loadDraft(id){mediaCalls.push(['draft',id]);return fixtureDraft();},async read(id){mediaCalls.push(['read',id]);return '/test-audio/'+id;},async file(id){mediaCalls.push(['file',id]);if(id==='late-art'){const canvas=document.createElement('canvas');canvas.width=canvas.height=32;canvas.getContext('2d').fillRect(0,0,32,32);return new Promise(resolve=>canvas.toBlob(resolve));}return(await fetch('/test-audio/'+id)).blob();}};}`;
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),route=url.pathname.replace(/^\/invincible/,'');
 if(route.startsWith('/test-audio/')){const bytes=voices[route.split('/').at(-1)];if(!bytes){res.writeHead(404).end();return;}res.setHeader('Content-Type','audio/wav');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),bytes.length-1):bytes.length-1;res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Content-Length':end-start+1});res.end(bytes.subarray(start,end+1));}else{res.setHeader('Content-Length',bytes.length);res.end(bytes);}return;}
 if(route==='/shared/firebase-client.js'){res.setHeader('Content-Type','text/javascript');res.end(auth);return;}
 if(route==='/creator/media-library.js'){res.setHeader('Content-Type','text/javascript');res.end(media);return;}
 if(route==='/learn/company-to-crown.js'){res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(path.join(root,'tests/fixtures/presentation.js'),'utf8').split('\n').find(line=>line.startsWith('export const fixtureJourney')).replace('fixtureJourney','journey'));return;}
 const file=path.resolve(root,'.'+(route.endsWith('/')?route+'index.html':route));if(!file.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':/\.(geojson|json)$/.test(file)?'application/json':file.endsWith('.ttf')?'font/ttf':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(file));
 }catch{res.statusCode=404;res.end();}});
(async()=>{let browser, page;try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[],requests=[];page.on('pageerror',error=>{errors.push(error.message);console.log('PAGE ERROR',error.message);});page.on('request',request=>requests.push(request.url()));page.setDefaultTimeout(30000);
 await page.goto(`http://127.0.0.1:${server.address().port}/learn/`);
 assert.ok(!requests.some(url=>/firebase-client|runtime.js|studio-video.mjs|maplibre/.test(url)),'Unopened shell must not load auth, renderer or encoder');
 const shell=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.decodedBodySize,0));assert.ok(shell<55000,`Shell resources ${shell} bytes`);
 await page.locator('#start').click();await page.waitForFunction(()=>!document.querySelector('#play').disabled&&!document.querySelector('#stageNotice').hidden===false);
 await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Ready.'));
 assert.equal(await page.locator('#historicalDate').textContent(),'1764');assert.equal(await page.locator('#picture').evaluate(canvas=>canvas.width),1920,'Native preview retains the export viewport and geographic extent');assert.ok(await page.evaluate(()=>mediaCalls.every(([type,id])=>id!=='late-art'&&id!=='insert')),'Future artwork and inserted recording stay unloaded');
 assert.ok(!requests.some(url=>url.includes('studio-video.mjs')),'Encoding bundle stays unloaded during ordinary playback');
 const reference=await page.locator('#picture').evaluate(canvas=>canvas.toDataURL());
 await page.getByRole('button',{name:'Diwani, 1765',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#historicalDate').textContent==='1765'&&document.querySelector('#stageNotice').hidden);
 await page.getByRole('button',{name:'Buxar, 1764',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#historicalDate').textContent==='1764'&&document.querySelector('#stageNotice').hidden);
 assert.equal(await page.locator('#picture').evaluate(canvas=>canvas.toDataURL()),reference,'Backward seek restores native map pixels');
 await page.locator('#play').click();await page.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')==='Pause narration');
 await page.waitForFunction(()=>Number(document.querySelector('#seek').value)>2.4);
 await page.locator('#play').click();const paused=Number(await page.locator('#seek').inputValue());await page.waitForTimeout(120);assert.equal(Number(await page.locator('#seek').inputValue()),paused,'Paused audio/playhead stays fixed');
 assert.ok(await page.evaluate(()=>mediaCalls.some(([type,id])=>type==='read'&&id==='insert')),'Inserted narration is loaded only when reached');
 const clipPositions=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/test-audio/')).map(r=>r.name));assert.ok(clipPositions.length>=2);
 // Scrub via the real range control; sequential and jumped playback share frames.
 await page.locator('#seek').evaluate(input=>{input.value='1.75';input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));});
 await page.waitForFunction(()=>Math.abs(Number(document.querySelector('#seek').value)-1.75)<.01&&document.querySelector('#stageNotice').hidden);
 for(const viewport of [{width:1440,height:900},{width:844,height:390},{width:667,height:375},{width:390,height:844}]){await page.setViewportSize(viewport);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');if(viewport.width>viewport.height)assert.ok(await page.locator('.transport').evaluate(element=>element.getBoundingClientRect().bottom<=innerHeight+1),'Landscape controls fit the viewport');}
 await page.setViewportSize({width:1440,height:900});await page.screenshot({path:path.join(out,'presentation-desktop.png')});await page.setViewportSize({width:844,height:390});await page.screenshot({path:path.join(out,'presentation-mobile-landscape.png')});
 await page.locator('[data-part="1"]').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Ready.')&&document.querySelector('[data-part="1"]').getAttribute('aria-pressed')==='true');assert.equal(await page.locator('#historicalDate').textContent(),'1857');
 assert.deepEqual(await page.evaluate(()=>mediaCalls.filter(([type])=>type==='draft').map(([,id])=>id)),['part-one','part-two'],'Only explicitly opened parts are fetched');
 await page.evaluate(()=>window.changeAccount(null));await page.waitForFunction(()=>document.querySelector('#play').disabled&&document.querySelector('#status').textContent.includes('account changed'));assert.equal(await page.locator('#picture').isVisible(),false);
 // Use the production runtime directly to compare web/export frames and encode a
 // window spanning a map/date transition plus an inserted narration and trim.
 const proof=await page.evaluate(async()=>{
  const {fixtureDraft}=await import('/tests/fixtures/presentation.js');const {readPresentationDraft,exportPresentation}=await import('/creator/presentation/runtime.js');const {createPresentationRenderer}=await import('/creator/presentation/renderer.js');
  const draft=fixtureDraft();draft.manifest.scenes[0].overlays.find(layer=>layer.id==='date').text='1764 · Updated once';const data=readPresentationDraft(draft),canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const media={read:id=>'/test-audio/'+id,file:async id=>(await fetch('/test-audio/'+id)).blob()};
  const renderer=createPresentationRenderer(canvas,data.manifest,data.timeline,data.brand,{getFile:id=>media.file(id)});let parity;
  try{await renderer.draw(1.75);const first=canvas.toDataURL();await renderer.draw(2.5);await renderer.draw(1.75);parity=canvas.toDataURL()===first;await renderer.draw(1.75,{exporting:true});parity&&=canvas.toDataURL()===first;}finally{await renderer.destroy();}
  if(!parity)throw Error('Web/backward-seek/export frame mismatch');
  const blob=await exportPresentation({draft,media,startSeconds:1.25,endSeconds:2.75});const bytes=new Uint8Array(await blob.arrayBuffer());let value='';for(let at=0;at<bytes.length;at+=32768)value+=String.fromCharCode(...bytes.subarray(at,at+32768));return{parity,bytes:btoa(value)};
 });
 fs.writeFileSync(path.join(out,'narrated-map-proof.mp4'),Buffer.from(proof.bytes,'base64'));assert.equal(proof.parity,true);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({shellResourceBytes:shell,backwardSeek:true,streamedInsertedNarration:true,landscapeLayouts:true,accountChangeCleared:true,webExportFrameParity:true,proof:'narrated-map-proof.mp4'}));
}catch(error){console.error(await page?.evaluate(()=>({status:document.querySelector('#status')?.textContent,time:document.querySelector('#seek')?.value,notice:document.querySelector('#stageMessage')?.textContent,busy:!document.querySelector('#stageNotice')?.hidden})).catch(()=>''));throw error;}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}})().catch(error=>{console.error(error);process.exitCode=1;});
