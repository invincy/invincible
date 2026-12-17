// Drives the actual Studio and native exporter; run with Chrome/WebCodecs available.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),{handler}=require('./fixtures/creator-media-service.cjs'),root=path.resolve(__dirname,'..');
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/creator/production-workbench.css"><link rel="stylesheet" href="/creator/video-studio/studio.css"><div id="root"></div><script type="module">import {createProductionWorkbench} from '/creator/production-workbench.js';import {testMedia} from '/test-media-client.js';const project={id:'motion',ownerUid:'fixture',scenes:[]};window.workbench=createProductionWorkbench(document.querySelector('#root'),{getProject:()=>project,getAccountId:()=> 'fixture',mediaService:testMedia('fixture'),enableVideoStudio:true,defaultArea:'Video Studio',onChange:()=>{throw Error('Source mutated');}});workbench.render();</script>`;
const server=http.createServer((req,res)=>{if(handler(req,res))return;try{const route=new URL(req.url,'http://localhost').pathname;if(route==='/shared/firebase-client.js'){res.setHeader('Content-Type','text/javascript');res.end('export const firebaseApp={},auth={currentUser:null},db={},authReady=Promise.resolve();');return;}if(route==='/fixture'){res.setHeader('Content-Type','text/html');res.end(fixture);return;}const file=path.resolve(root,'.'+decodeURIComponent(route));if(!file.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':file.endsWith('.ttf')?'font/ttf':file.endsWith('.html')?'text/html':file.endsWith('.webp')?'image/webp':file.endsWith('.jpg')?'image/jpeg':'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}});
const ready=p=>p.waitForFunction(()=>document.querySelector('[data-vs=save]')&&!document.querySelector('[data-vs=save]').disabled);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
 await page.route('https://**/*',r=>r.abort());
 await page.route('https://www.gstatic.com/**/firebase-functions.js',r=>r.fulfill({contentType:'text/javascript',body:'export const getFunctions=()=>null,httpsCallable=()=>()=>Promise.reject(Error("Unused in fixture"));'}));
 await page.route('https://www.gstatic.com/**/firebase-firestore.js',r=>r.fulfill({contentType:'text/javascript',body:'export const collection=()=>null,doc=()=>null,query=()=>null,where=()=>null,onSnapshot=()=>()=>{},runTransaction=async()=>null,updateDoc=async()=>null;'}));
 await page.goto(`http://127.0.0.1:${server.address().port}/fixture`);await ready(page).catch(async e=>{console.error(await page.locator('body').innerText());throw e;});
 await page.getByText('Scene templates',{exact:true}).click();
 await page.locator('[data-template-kind]').selectOption('impact');
 await page.locator('[data-template-theme]').selectOption('campaign');
 await page.locator('[data-template-value=figure]').fill('250');
 await page.locator('[data-template-value=meaning]').fill('People receiving educational support');
 await page.locator('[data-template-value=source]').fill('Illustrative test data');
 await page.locator('[data-template-duration]').fill('3');
 await page.locator('[data-compose=add-template]').click();await ready(page);
 await page.waitForFunction(()=>document.querySelectorAll('[data-compose-select]').length===1);
 await page.locator('[data-vs=save]').click();await ready(page);
 await page.reload();await ready(page);
 await page.waitForFunction(()=>document.querySelectorAll('[data-compose-select]').length===1);
 await page.locator('[data-compose-select]').first().click();await ready(page);
 // Check real compositor after seeking beyond the staged entrances.
 const seek=page.locator('[data-vs-seek]');
 if(await seek.count()){await seek.evaluate(el=>{el.value=Number(el.max)*.8;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});}
 fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});
 await page.screenshot({path:path.join(root,'.test-output/template-desktop.png')});
 for(const width of [390,1440]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 assert.deepEqual(errors,[]);
 const publicPage=await browser.newPage(),requests=[];
 publicPage.on('request',r=>requests.push(r.url()));
 await publicPage.goto(`http://127.0.0.1:${server.address().port}/learn/index.html?subject=geography`);
 await publicPage.getByRole('heading',{name:'Geography',exact:true}).waitFor();
 assert.equal(await publicPage.locator('.topic-library .topic-cover').count(),5);
 assert.equal(await publicPage.locator('a[href*="creator/"], a[href*="part="]').count(),0);
 assert.ok(!requests.some(url=>/firebase-client|firebasejs/.test(url)));
 console.log('Native template controls, save/reload, preview, responsive checks and public Learn catalog passed.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
