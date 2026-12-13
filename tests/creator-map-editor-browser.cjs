// Local synthetic fixtures only; no authenticated reads or writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const fixture=`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/creator/history-workspace.css"><link rel="stylesheet" href="/shared/spatial-workspace.css"><style>body{margin:0;background:#0c1722;font-family:system-ui}.history-workspace{max-height:none}</style><div id="editor"></div><script type="module">import {mountMapEditor} from '/creator/map-editor.js';import {britishIndiaDemo} from '/tests/fixtures/history-project.js';window.project=britishIndiaDemo();window.changes=0;window.editor=mountMapEditor(document.querySelector('#editor'),{getProject:()=>window.project,onChange:()=>window.changes++,onAdvanced:()=>{}});</script>`;
const server=http.createServer((req,res)=>{try{const route=new URL(req.url,'http://localhost').pathname;if(route==='/fixture'){res.setHeader('Content-Type','text/html');res.end(fixture);return;}const file=path.join(root,route);if(!file.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':/\.(json|geojson)$/.test(file)?'application/json':'text/html');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end('not found');}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/creator/map-assets-client.js*',r=>r.fulfill({contentType:'text/javascript',body:`export async function resolveMapAsset(a){return a.url||'https://assets.example/image.png';}export async function uploadMapAsset(projectId,file,assetId,credit){window.uploadIds??=[];uploadIds.push(assetId);if(uploadIds.length===1)throw Error('Synthetic upload failure; retry');return {id:assetId,name:file.name,type:'image',credit,storageProjectId:projectId,storagePath:'creatorProjects/'+projectId+'/mapAssets/'+assetId};}`}));
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedBrief=text;}}}));
 await page.goto(`http://127.0.0.1:${server.address().port}/fixture`);await page.waitForFunction(()=>document.querySelector('[data-editor-status]').textContent.startsWith('Drag artwork'));
 await page.locator('summary').filter({hasText:'Animate from ChatGPT instructions'}).click();await page.locator('[data-edit=animation-brief]').click();await page.waitForFunction(()=>!!window.copiedBrief);assert.match(await page.evaluate(()=>window.copiedBrief),/INVINCIBLE DOCUMENTARY MOTION STANDARD/);assert.match(await page.evaluate(()=>window.copiedBrief),/invincible-map-animation version 1/);await page.locator('summary').filter({hasText:'Animate from ChatGPT instructions'}).click();
 const click=async name=>{await page.locator(`[data-edit=${name}]`).click();};
 const settled=()=>page.waitForFunction(()=>document.querySelector('[data-editor-status]').textContent==='Map changes saved to the current project draft.');
 await page.locator('[data-tool=gold]').click();await page.locator('[data-map]').click({position:{x:250,y:180}});await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).kind),'icon');
 await page.locator('[data-name]').fill('Gold artwork');await page.locator('[data-name]').press('Tab');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).name),'Gold artwork');
 await page.locator('[data-prop=lng]').fill('82');await page.locator('[data-prop=lng]').press('Tab');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).position[0]),82);
 await click('undo');await settled();assert.notEqual(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).position[0]),82);await click('redo');await settled();
 await click('down');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.layers.at(-2).name),'Gold artwork');
 const id=await page.evaluate(()=>project.historicalMap.visual.layers.find(l=>l.name==='Gold artwork').id);await page.locator(`[data-toggle="${id}"]`).click();await settled();assert.equal(await page.evaluate(id=>project.historicalMap.visual.layers.find(l=>l.id===id).visible,id),false);
 await click('route');await page.locator('[data-map]').click({position:{x:200,y:200}});await page.locator('[data-map]').click({position:{x:300,y:250}});await click('finish');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).coordinates.length),2);
 await click('capture');await settled();assert.ok(await page.locator('[data-key]').count());await click('play');await page.waitForFunction(()=>parseFloat(document.querySelector('[data-time]').textContent)>0.2);await click('pause');
 await page.locator('summary').filter({hasText:'Historical GeoJSON'}).click();await page.locator('[data-geo]').fill(JSON.stringify({type:'Polygon',coordinates:[[[80,20],[81,20],[80,21],[80,20]]]}));await click('geo');assert.match(await page.locator('[data-editor-status]').textContent(),/Review the geometry/);
 await page.locator('[data-geo-label]').fill('Synthetic polygon fixture');await page.locator('[data-geo-date]').fill('TEST ONLY');await page.locator('[data-geo-source]').fill('https://example.org/test-fixture');await page.locator('[data-geo-note]').fill('Synthetic automated test, not historical evidence.');await page.locator('[data-reviewed]').check();await click('geo');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.features.features.length),1);

 await page.locator('summary').filter({hasText:'Find a historical territory'}).click();
 await page.locator('[data-reference-name]').fill('Lodi');
 await click('reference-find');
 await page.waitForFunction(()=>document.querySelector('[data-reference-result]').options.length>0);
 await click('reference-use');
 assert.match(await page.locator('[data-geo-label]').inputValue(),/Lodi Dynasty.*Approximate extent/);
 assert.match(await page.locator('[data-geo-note]').inputValue(),/CC BY 4.0/);
 assert.equal(await page.locator('[data-reviewed]').isChecked(),false);
 assert.equal(await page.evaluate(()=>project.historicalMap.features.features.length),1);
 await page.locator('[data-reviewed]').check();
 await page.locator('[data-geo-note]').fill('Cliopatria v0.2.1 · CC BY 4.0 · approximate extent');
 assert.equal(await page.locator('[data-reviewed]').isChecked(),false);
 await page.locator('[data-reviewed]').check();
 await click('geo');await settled();
 assert.equal(await page.evaluate(()=>project.historicalMap.features.features.length),2);
 await click('undo');await settled();
 await page.locator('[data-reference-name]').fill('NoSuchPolityFixture');
 await click('reference-find');
 assert.match(await page.locator('[data-reference-status]').textContent(),/No matching outline/);
 assert.equal(await page.locator('[data-edit=reference-use]').isDisabled(),true);

 await page.locator('[data-reference-name]').fill('Lodi, Bengal');
 await click('reference-find');
 await page.waitForFunction(()=>document.querySelector('[data-reference-result]').options.length>=2);
 assert.ok(await page.locator('[data-reference-result]').locator('option').allTextContents().then(rows=>rows.some(row=>row.includes('Lodi'))&&rows.some(row=>row.includes('Bengal'))));
 await click('reference-year-view');
 assert.match(await page.locator('[data-reference-status]').textContent(),/active territory outlines loaded together/);
 const yearPack=JSON.parse(await page.locator('[data-geo]').inputValue());
 assert.ok(yearPack.features.length>=25);
 assert.ok(yearPack.features.every(feature=>/^#[0-9a-f]{6}$/i.test(feature.properties.color)));
 assert.equal(await page.locator('[data-reviewed]').isChecked(),false);
 assert.equal(await page.evaluate(()=>project.historicalMap.features.features.length),1);
 await page.locator('[data-reviewed]').check();await click('geo');await settled();
 assert.ok(await page.evaluate(()=>project.historicalMap.features.features.length>=26));
 assert.ok(await page.evaluate(async()=>{const {visualMap}=await import('/creator/map-editor-model.js');return visualMap(project.historicalMap).visual.layers.filter(layer=>layer.kind==='feature').some(layer=>layer.color==='#d8b873');}));
 await click('undo');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.features.features.length),1);

 // Real MapLibre image, terrain and Three.js layers with intercepted synthetic assets.
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='rgb(1,134,160)';x.fillRect(0,0,256,256);return c.toDataURL().split(',')[1];});
 const raw=Buffer.from(new Float32Array([-1,0,0,1,0,0,0,2,0]).buffer);
 const gltf={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0},material:0}]}],materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[1,0.7,0,1]}}],buffers:[{byteLength:raw.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:raw.length}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-1,0,0],max:[1,2,0]}]};
 const json=Buffer.from(JSON.stringify(gltf)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32);json.copy(padded);const glb=Buffer.alloc(12+8+padded.length+8+raw.length);glb.writeUInt32LE(0x46546c67,0);glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(padded.length,12);glb.writeUInt32LE(0x4e4f534a,16);padded.copy(glb,20);glb.writeUInt32LE(raw.length,20+padded.length);glb.writeUInt32LE(0x004e4942,24+padded.length);raw.copy(glb,28+padded.length);
 await page.route('https://assets.example/**',r=>{const url=r.request().url();return r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:url.endsWith('.glb')?'model/gltf-binary':url.endsWith('.json')?'application/json':'image/png',body:url.endsWith('.glb')?glb:url.endsWith('.json')?JSON.stringify({tilejson:'2.2.0',tiles:['https://assets.example/{z}/{x}/{y}.png'],minzoom:0,maxzoom:0}):Buffer.from(png,'base64')});});

 await page.evaluate(png=>{const host=document.querySelector('[data-map]'),r=host.getBoundingClientRect(),bytes=Uint8Array.from(atob(png),c=>c.charCodeAt(0)),dt=new DataTransfer();dt.items.add(new File([bytes],'test-art.png',{type:'image/png'}));host.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,clientX:r.left+350,clientY:r.top+200,dataTransfer:dt}));},png);
 await page.locator('[data-asset-url]').fill('https://assets.example/image.png');await click('asset');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).kind),'image');

 await page.locator('[data-asset-search]').fill('missing');assert.equal(await page.locator('[data-asset-ref]').count(),0);await page.locator('[data-asset-search]').fill('test-art');assert.equal(await page.locator('[data-asset-ref]').count(),1);
 await page.locator('[data-asset-edit]').click();await page.locator('[data-asset-credit]').fill('Synthetic image credit');await click('asset-save');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.assets.at(-1).credit),'Synthetic image credit');
 await page.locator('[data-asset-remove]').click();assert.match(await page.locator('[data-editor-status]').textContent(),/placements/);
 const libraryDownload=page.waitForEvent('download');await click('library-export');const library=fs.readFileSync(await (await libraryDownload).path());await page.locator('[data-library-import]').setInputFiles({name:'assets.json',mimeType:'application/json',buffer:library});await settled();assert.equal(await page.evaluate(()=>project.historicalMap.visual.assets.length),1);
 const dragBefore=await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).position);await page.locator('[data-map]').scrollIntoViewIfNeeded();const bounds=await page.locator('[data-map]').boundingBox();await page.mouse.move(bounds.x+350,bounds.y+200);await page.mouse.down();await page.mouse.move(bounds.x+390,bounds.y+230,{steps:4});await page.mouse.up();await settled();assert.notDeepEqual(await page.evaluate(()=>project.historicalMap.visual.layers.at(-1).position),dragBefore);

 await page.locator('[data-asset-name]').fill('BSF');await page.evaluate(()=>project.id='project');await page.locator('[data-upload-file]').setInputFiles({name:'private-gold.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await click('upload');assert.match(await page.locator('[data-editor-status]').textContent(),/Synthetic upload failure/);await click('upload');await page.waitForFunction(()=>document.querySelector('[data-editor-status]').textContent.startsWith('Custom asset uploaded'));
 assert.equal(await page.evaluate(()=>project.historicalMap.visual.assets.at(-1).name),'BSF');assert.equal(await page.evaluate(()=>uploadIds[0]===uploadIds[1]),true);assert.equal(await page.evaluate(()=>project.historicalMap.visual.assets.at(-1).url),undefined);assert.equal(await page.evaluate(()=>project.historicalMap.visual.assets.at(-1).storageProjectId),'project');
 await page.evaluate(async()=>{const {createHistoryPlayer}=await import('/creator/history-player.js');const {emptyMap}=await import('/creator/history-model.js');const host=document.createElement('div');host.style.cssText='width:600px;height:400px;position:relative';document.body.append(host);const m=emptyMap(),sid=project.scenes[0].id,base={name:'Synthetic asset',classification:'illustrative',sceneId:sid,offset:0,duration:8,position:[80,23],scale:1000,rotation:0,altitude:0,visible:true,opacity:1,color:'#c5a15d'};m.camera=[{sceneId:sid,offset:0,center:[80,23],zoom:8,pitch:45,bearing:0}];m.visual={version:1,assets:[{id:'test-image',name:'Synthetic image',type:'image',url:'https://assets.example/image.png'},{id:'test-glb',name:'Synthetic triangle',type:'glb',url:'https://assets.example/triangle.glb'}],layers:[{...base,id:'image',kind:'image',assetId:'test-image',scale:1,corners:[[79.99,23.01],[80.01,23.01],[80.01,22.99],[79.99,22.99]]},{...base,id:'glb',kind:'glb',assetId:'test-glb'}],terrain:{enabled:true,url:'https://assets.example/dem.json',attribution:'Synthetic test DEM',encoding:'mapbox',exaggeration:1}};window.renderErrors=[];window.renderSpec=m;window.renderPlayer=await createHistoryPlayer(host,project,m,{onError:e=>renderErrors.push(e)});await renderPlayer.loaded;window.renderHost=host;});
 await page.waitForFunction(()=>renderPlayer.map.getLayer('visual-glb')?.implementation?.loaded,{},{timeout:15000});
 await page.waitForFunction(()=>renderPlayer.map.areTilesLoaded());assert.deepEqual(await page.evaluate(()=>renderErrors),[]);
 assert.equal(await page.evaluate(()=>renderPlayer.map.getTerrain().source),'visual-dem');
 assert.equal(await page.evaluate(()=>renderPlayer.map.getLayer('visual-glb').implementation.visible),true);
 await page.evaluate(()=>renderPlayer.seek(9));assert.equal(await page.evaluate(()=>renderPlayer.map.getLayer('visual-glb').implementation.visible),false);
 await page.evaluate(async()=>{renderSpec.visual.layers.reverse();await renderPlayer.setSpec(renderSpec);renderPlayer.seek(2);});
 assert.deepEqual(await page.evaluate(()=>renderErrors),[]);assert.ok(await page.evaluate(()=>renderPlayer.map.getLayer('visual-glb')));assert.deepEqual(await page.evaluate(()=>renderPlayer.map.style._order.filter(id=>id.startsWith('visual-'))),['visual-glb','visual-image']);

 await page.evaluate(async()=>{renderSpec.projection='globe';renderSpec.camera[0]={...renderSpec.camera[0],zoom:0,pitch:0};await renderPlayer.setSpec(renderSpec);renderPlayer.seek(0);});
 await page.waitForFunction(()=>renderPlayer.map.getProjection().type==='globe');
 assert.equal(await page.evaluate(()=>!!renderPlayer.map.getLayer('visual-glb')),false);
 assert.equal(await page.evaluate(()=>renderSpec.visual.layers.some(l=>l.kind==='glb')),true);
 const visibility=await page.evaluate(async()=>{const {locationVisible,surfacePosition}=await import('/creator/map-globe.js');let rejected=false;try{surfacePosition(renderPlayer.map,[0,0],'globe');}catch{rejected=true;}return [locationVisible(renderPlayer.map,[80,23],'globe'),locationVisible(renderPlayer.map,[-100,-23],'globe'),rejected];});assert.deepEqual(visibility,[true,false,true]);
 await page.evaluate(()=>{renderHost.scrollIntoView();});await page.waitForTimeout(1000);fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});await page.locator('body > div').last().screenshot({path:path.join(root,'.test-output/creator-globe.png')});
 await page.evaluate(async()=>{renderSpec.projection='mercator';await renderPlayer.setSpec(renderSpec);});assert.ok(await page.evaluate(()=>renderPlayer.map.getLayer('visual-glb')));
 await page.evaluate(()=>{renderPlayer.destroy();renderHost.remove();});

 await page.locator('summary').filter({hasText:'Camera & keyframes'}).click();await click('fly-in');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.projection),'globe');assert.equal(await page.evaluate(()=>project.historicalMap.camera.some(c=>c.zoom===0)),true);
 await click('orbit');await settled();assert.equal(await page.evaluate(()=>project.historicalMap.camera.filter(c=>c.sceneId===project.scenes[0].id).length),4);
 const savedCamera=await page.evaluate(()=>JSON.stringify(project.historicalMap.camera));await page.locator('[data-camera-script]').fill('[{"sceneId":"missing"}]');await click('camera-script');assert.match(await page.locator('[data-editor-status]').textContent(),/missing scene/);assert.equal(await page.evaluate(()=>JSON.stringify(project.historicalMap.camera)),savedCamera);
 await page.locator('[data-projection]').selectOption('mercator');await settled();
 // Download/import uses real browser file handling and proves append-only scene reuse.
 const downloadPromise=page.waitForEvent('download');await click('scene-export');const download=await downloadPromise;const packageText=fs.readFileSync(await download.path(),'utf8');await page.locator('summary').filter({hasText:'Import / export'}).click();await page.locator('[data-import]').setInputFiles({name:'scene.json',mimeType:'application/json',buffer:Buffer.from(packageText)});await page.waitForFunction(()=>project.scenes.length===5);assert.equal(await page.evaluate(()=>project.scenes[0].voiceover),JSON.parse(packageText).scene.voiceover);
 // Failed import leaves the current map and scenes untouched.
 const before=await page.evaluate(()=>JSON.stringify(project));await page.locator('[data-json]').fill('{"version":1}');await click('apply');assert.match(await page.locator('[data-editor-status]').textContent(),/version|theme/);assert.equal(await page.evaluate(()=>JSON.stringify(project)),before);
 for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`overflow at ${width}`);}
 fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});await page.screenshot({path:path.join(root,'.test-output/creator-map-desktop.png'),fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(root,'.test-output/creator-map-mobile.png'),fullPage:true});
 // Imported instructions reuse the named private upload, not a built-in badge or duplicate asset.
 const oldSceneCount=await page.evaluate(()=>project.scenes.length),oldAssetCount=await page.evaluate(()=>project.historicalMap.visual.assets.length);
 const namedPlan={format:'invincible-map-animation',version:1,title:'Custom BSF fixture',duration:1,aspectRatio:'16:9',basemap:'physical',terrain:false,camera:[{time:0,center:[80,23],zoom:4,pitch:0,bearing:0}],assets:[{id:'bsf-art',libraryName:'BSF'}],layers:[{id:'custom-bsf',type:'image',name:'Custom BSF',start:0,end:1,assetId:'bsf-art',position:[80,23],corners:[[79.5,23.5],[80.5,23.5],[80.5,22.5],[79.5,22.5]]}]};
 await page.getByRole('button',{name:'Import animation',exact:true}).click();await page.locator('[data-animation-plan]').fill(JSON.stringify(namedPlan));await click('animation-check');assert.match(await page.locator('[data-editor-status]').textContent(),/More than one library asset/);assert.equal(await page.locator('[data-edit=animation-add]').isDisabled(),true);namedPlan.assets=[{id:'bsf-art',libraryId:await page.evaluate(()=>project.historicalMap.visual.assets.find(a=>a.name==='BSF').id)}];await page.locator('[data-animation-plan]').fill(JSON.stringify(namedPlan));await click('animation-check');await click('animation-add');await page.waitForFunction(n=>project.scenes.length===n+1,oldSceneCount);await page.waitForFunction(()=>document.querySelector('[data-editor-status]').textContent.startsWith('Animation appended'));
 assert.equal(await page.evaluate(()=>project.historicalMap.visual.assets.length),oldAssetCount);assert.equal(await page.evaluate(()=>{const m=project.historicalMap;return m.visual.layers.at(-1).assetId===m.visual.assets.find(a=>a.name==='BSF').id;}),true);
 assert.deepEqual(errors,[]);console.log('Visual map editor: native MapLibre, placement, edit, undo/redo, stack, route, camera, reviewed GeoJSON, scene reuse, rejected import and responsive layout passed.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
