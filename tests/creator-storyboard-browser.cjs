// Controlled Firestore-shaped fixture; never contacts production Firebase.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const fixture=[
"export const db={},auth={currentUser:{uid:'owner',email:'owner@example.com'}},authReady=Promise.resolve();export async function observeAuth(callback){queueMicrotask(()=>callback(auth.currentUser));return()=>{}}export const storageError=error=>error?.code==='revision-conflict'||error?.code==='failed-precondition'||error?.code==='aborted'?'This project was updated in another session or tab. Reload the latest cloud copy before overwriting.':'Save failed.';",
"let listeners=[];const read=()=>JSON.parse(localStorage.getItem('test.creator')||'{}');",
"export const doc=(db,...parts)=>parts.join('/');export const collection=(db,name)=>name;export const where=(...args)=>args;export const query=(collection,...filters)=>({collection,filters});export const serverTimestamp=()=>1;",
"function snapshot(ref){const data=read();if(typeof ref==='string')return {exists:()=>!!data[ref],data:()=>data[ref],metadata:{hasPendingWrites:false,fromCache:false}};return {docs:Object.entries(data).filter(([key,value])=>key.startsWith('creatorProjects/')&&ref.filters.every(([field,op,wanted])=>op==='=='?value[field]===wanted:value[field]?.includes(wanted))).map(([key,value])=>({id:key.split('/')[1],data:()=>value}))}}",
"export async function getDoc(ref){return snapshot(ref)}export async function getDocs(ref){return snapshot(ref)}",
"export function onSnapshot(ref,...args){const callback=args.find(item=>typeof item==='function');const listener=()=>callback(snapshot(ref));listeners.push(listener);queueMicrotask(listener);return()=>listeners=listeners.filter(item=>item!==listener)}",
"export async function runTransaction(db,fn){window.writes=(window.writes||0)+1;await new Promise(resolve=>setTimeout(resolve,window.saveDelay||20));if(window.failSave)throw Object.assign(Error('denied'),{code:'permission-denied'});const reads=new Map(),writes=[];const result=await fn({async get(ref){const snap=snapshot(ref);reads.set(ref,snap.exists()?JSON.stringify(snap.data()):null);return snap;},set(ref,value){writes.push([ref,value]);}});const all=read();for(const [ref,expected] of reads){const current=Object.prototype.hasOwnProperty.call(all,ref)?JSON.stringify(all[ref]):null;if(current!==expected)throw Object.assign(Error('aborted'),{code:'aborted'});}for(const [ref,value] of writes)all[ref]=value;localStorage.setItem('test.creator',JSON.stringify(all));listeners.forEach(fn=>fn());return result;}export async function setDoc(ref,value){window.writes=(window.writes||0)+1;await new Promise(resolve=>setTimeout(resolve,window.saveDelay||20));if(window.failSave)throw Error('denied');const all=read();all[ref]={...all[ref],...value};localStorage.setItem('test.creator',JSON.stringify(all));listeners.forEach(fn=>fn())}export async function deleteDoc(ref){const all=read();delete all[ref];localStorage.setItem('test.creator',JSON.stringify(all));listeners.forEach(fn=>fn())}"
 ,"export const orderBy=()=>({}),limit=()=>({}),startAfter=()=>({});export {setDoc as updateDoc};"
].join('\n');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname;
 res.setHeader('Content-Type',/\.m?js$/.test(url)?'text/javascript':url.endsWith('.css')?'text/css':'text/html');
 if(url==='/invincible/ai/'){res.end('<style>html,body{background:#0e111a;color-scheme:dark}</style><body></body>');return;}
 if(url==='/invincible/creator/tts-api.js'){res.end('export const loadVoices=async()=>[];export const generateVoiceover=async()=>{throw Error("Voice generation is outside this fixture")};export const retimeVoiceover=async()=>{throw Error("Voice speed processing is outside this fixture")};export const runCreatorOpenAi=async()=>{throw Error("Cloud AI is outside this fixture")};');return;}
 if(url==='/fixture.mjs'||url==='/invincible/shared/firebase-client.js'){res.end(fixture);return;}
 try{
  let file=path.join(root,url.replace(/^\/invincible\/?/,''));
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(/\.(png|webp|jpg|ico)$/.test(file)){res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.jpg')?'image/jpeg':'image/png');res.end(fs.readFileSync(file));return;}
  if(file.endsWith('.ttf')){
   res.setHeader('Content-Type','font/ttf');
   res.end(fs.readFileSync(file));
   return;
  }
  let content=fs.readFileSync(file,'utf8').replaceAll('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js','/fixture.mjs');
  res.end(content);
 }catch{res.statusCode=404;res.end('Missing');}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/invincible/creator/';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.error('Creator page error',error.message)});await page.route('https://**/*',route=>new URL(route.request().url()).hostname==='gibs.earthdata.nasa.gov'?route.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')}):route.abort());
  page.on('dialog',dialog=>dialog.accept());
  if(process.env.CREATOR_THEME_ONLY==='1'){
   await page.goto(base);await page.locator('#app:not([hidden])').waitFor();
   await page.evaluate(()=>localStorage.setItem('test.creator',JSON.stringify({'creatorProjects/visual':{id:'visual',title:'Company to Crown',ownerUid:'owner',ownerEmail:'owner@example.com',status:'Draft',stage:'Script',scenes:[],description:'Synthetic project for visual review'}})));
   await page.reload();await page.locator('.project-home-card').first().waitFor();
   for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]){
    await page.setViewportSize({width,height});
    for(const theme of ['one','two','three']){
     await page.evaluate(theme=>{localStorage.setItem('invincible-visual-theme',theme);window.dispatchEvent(new StorageEvent('storage',{key:'invincible-visual-theme',newValue:theme}));},theme);
     await page.waitForFunction(theme=>document.documentElement.dataset.visualTheme===theme,theme);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${width}: Creator width`);
     const open=page.locator('.project-home-card [data-open]').first();await open.waitFor();assert.ok(await open.isEnabled());
     assert.equal(await page.locator('body>.dashboard-backdrop').count(),1);
    }
    if([390,1440].includes(width))await page.screenshot({path:path.join(root,`.test-output/creator-electric-${width}.png`),fullPage:true});
   }
   assert.deepEqual(errors,[]);console.log('Creator home: three themes, one backdrop, reachable project actions and eight responsive viewports passed.');return;
  }
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copied=text}}}));
  const openArea=async name=>{
   await page.locator('#app:not([hidden])').waitFor();
   const direct=page.locator('[data-project-area="'+name+'"]:not([data-tool-mode])');
   if(name!=='Storyboard'&&await direct.count()){await direct.click();return;}
   // The old workbench remains covered for data compatibility, but it is no longer
   // exposed by the user-facing Script & scenes step.
   if(await page.locator('#projectVoiceoverStep').isVisible())await page.locator('[data-project-area="Assets"]:not([data-tool-mode])').click();
   await page.locator('#projectStoryboard [data-tab="'+name+'"]').evaluate(button=>button.click());
  };
  const stored=()=>page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('test.creator')||'{}')).find(item=>item.title==='Gaganyaan production'));
  // Creator Studio's New project action opens an untitled Script-first project directly.
  await page.goto(base);await page.locator('#app:not([hidden])').waitFor();
  {const panelWidths=await page.locator('.creator-project-panels>.space-panel').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));assert.equal(panelWidths.length,3);assert.ok(Math.max(...panelWidths)-Math.min(...panelWidths)<1);}
  await page.screenshot({path:path.join(root,'.test-output/creator-three-panels.png')});
  await page.locator('#addContent:enabled').click();
  await page.waitForURL(/project\.html\?draft=1&id=/);
  await page.locator('#projectTitle').filter({hasText:'Untitled project'}).waitFor();
  await page.locator('#projectVoiceoverStep:not([hidden])').waitFor();
  const mobileScript=page.frameLocator('#projectVoiceoverFrame');
  for(const [width,height] of [[320,568],[390,844],[430,932]]){
   await page.setViewportSize({width,height});
   const steps=await page.locator('.project-workspace-nav > button').evaluateAll(buttons=>
    buttons.slice(0,4).map(button=>button.getBoundingClientRect().right));
   assert.ok(steps.every(right=>right<=width),'All four workflow steps fit at '+width);
   const projectTools=page.locator('#projectToolsDialog');
   const projectToolsButton=page.locator('#openProjectTools');
   assert.equal(await projectTools.isVisible(),false);
   await projectToolsButton.click();
   await projectTools.waitFor();
   assert.equal(await projectTools.getByRole('button',{name:'Save & return'}).isVisible(),true);
   await page.keyboard.press('Escape');
   await projectTools.waitFor({state:'hidden'});
   assert.equal(await projectToolsButton.evaluate(el=>document.activeElement===el),true);
   const panes=await mobileScript.locator('.voice-script-pane').evaluate(pane=>{
    const bounds=selector=>pane.querySelector(selector).getBoundingClientRect();
    return {editor:bounds('#script').bottom,script:bounds('.script-panel').bottom,recording:bounds('.result-panel').top};
   });
   assert.ok(panes.editor<=panes.script&&panes.script<=panes.recording,'Script stays above Recording at '+width);
   const recent=page.getByLabel('Recent projects',{exact:true});
   await recent.click();
   const menu=await page.locator('#recentProjects[open] .project-recent-menu').boundingBox();
   assert.ok(menu.x>=0&&menu.x+menu.width<=width,'Recent Projects fits at '+width);
   await recent.click();
  }
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:844});
   const launcher=page.getByRole('button',{name:'Agent Notebook',exact:true});
   const notebook=page.getByRole('dialog',{name:'Agent Notebook'});
   const script=page.locator('#projectVoiceoverStep');
   const before=await script.boundingBox();
   await launcher.click();
   await notebook.waitFor();
   assert.deepEqual(await script.boundingBox(),before,'Opening the notebook does not move the editor');
   assert.equal(await page.locator('[data-project-area="Voiceover"]').getAttribute('aria-current'),'step');
   const bounds=await notebook.boundingBox();
   assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width&&bounds.y+bounds.height<=844,'Notebook fits its viewport');
   await notebook.getByText('Runbook and plugin tools',{exact:true}).click();
   assert.equal(await notebook.getByText('apply_creator_scene_patch',{exact:true}).isVisible(),true);
   await notebook.getByText('Runbook and plugin tools',{exact:true}).click();
   await page.keyboard.press('Escape');
   await notebook.waitFor({state:'hidden'});
   assert.equal(await launcher.evaluate(button=>button===document.activeElement),true);
  }
  await page.setViewportSize({width:1440,height:1000});
  assert.equal(await page.locator('[data-project-area="Voiceover"]').getAttribute('aria-current'),'step');
  assert.deepEqual(await page.locator('.project-workspace-nav [data-project-area]').allTextContents(),['1 Script','2 Sync plan','3 Review maps','4 Motion & export','▶ Quick scene preview','Map Editor','Battlefield Editor','Assets & 3D']);
  assert.match(await page.locator('#workflowGuide').innerText(),/Step 1 of 4/);
  assert.equal(await page.frameLocator('#projectVoiceoverFrame').locator('[name="aiProvider"][value="cloud"]').isChecked(),true,'Creator Studio reuses OpenAI by default while keeping Local AI selectable');
  assert.equal(await page.evaluate(()=>window.writes||0),0,'Opening an untitled project does not save it before the user edits it');
  await page.goto(base);await page.locator('#app:not([hidden])').waitFor();
  await page.evaluate(()=>{const data=JSON.parse(localStorage.getItem('test.creator')||'{}');data['creatorProjects/draft-production']={id:'draft-production',title:'Draft production',ownerUid:'owner',ownerEmail:'owner@example.com',editorEmails:[],stage:'Ideas',format:'Short',scenes:[],assets:[],animationGroups:[]};localStorage.setItem('test.creator',JSON.stringify(data));});
  await page.reload();await page.locator('#app:not([hidden])').waitFor();
  await page.locator('#projectGrid .content-card').filter({hasText:'Draft production'}).locator('[data-edit]').click();
  const dialog=page.locator('#contentDialog');
  await dialog.locator('.advanced-project-setup>summary').click();
  await dialog.locator('[data-filter-search]').fill('rocket');await dialog.locator('[data-filter-search]').press('Enter');
  assert.equal(await dialog.evaluate(node=>node.open),true);
  assert.equal(await page.evaluate(()=>window.writes||0),0);
  await dialog.locator('[data-filter-search]').fill('');
  const draftTable='Voiceover\tVisual / Animation\tAssets Required\tTimeline\tProduction Method\tAnimation Group\tTimestamp\nभारत — exact narration!\tRocket orbit\tLVM3\t0–4s\tBlender\tUpper assembly\t00:00.125–00:04.875\nSecond voice\tEarth\tTexture\t4–8s\tAI Video\t\t00:04.875–00:08.250';
  await dialog.locator('[data-paste]').fill(draftTable);
  await dialog.locator('[data-action=preview]').click();
  assert.equal(await dialog.locator('.wb-preview article').count(),2);
  assert.equal(await dialog.evaluate(node=>node.open),true);
  await dialog.locator('[data-action=import]').click();
  assert.equal(await dialog.locator('.wb-scene').count(),1);
  assert.equal(await dialog.locator('.wb-nav-entry').count(),2);
  const draftScene=()=>dialog.locator('.wb-scene');
  const firstSceneId=await draftScene().getAttribute('data-scene');
  assert.equal(await draftScene().getByLabel('Voiceover timestamp',{exact:true}).inputValue(),'00:00.125–00:04.875');
  assert.equal(await draftScene().locator('[data-field=timing]').inputValue(),'0–4s');
  const longVisual=('Camera follows the upper assembly; preserve module details and solar arrays.\n').repeat(12);
  await draftScene().locator('[data-field=visual]').fill(longVisual);
  assert.equal(await draftScene().locator('[data-field=visual]').evaluate(el=>el.clientHeight>=el.scrollHeight-1),true);
  await page.setViewportSize({width:393,height:852});
  await page.waitForFunction(()=>{const el=document.querySelector('#contentStoryboard [data-field=visual]');return el.clientHeight>=el.scrollHeight-1;});
  await page.setViewportSize({width:1440,height:1000});
  await dialog.locator('[data-action=next-scene]').click();
  assert.notEqual(await draftScene().getAttribute('data-scene'),firstSceneId);
  await dialog.locator('[data-action=previous-scene]').click();
  assert.equal(await draftScene().locator('[data-field=visual]').inputValue(),longVisual);
  await dialog.locator('[data-action=toggle-sidebar]').click();
  assert.equal(await dialog.locator('.wb-navigator').isVisible(),false);
  await dialog.locator('[data-action=toggle-sidebar]').click();
  await dialog.locator('[data-action=view-mode]').click();
  assert.equal(await dialog.locator('.wb-scene').count(),2);
  assert.equal(await dialog.locator('.wb-scene.is-open').count(),0);
  await dialog.locator('[data-action=expand-all]').click();
  assert.equal(await dialog.locator('.wb-scene.is-open').count(),2);
  assert.equal(await dialog.locator('[data-field=assetReferences]').count(),2,'Each expanded scene has a single reference editor');
  await dialog.locator('[data-filter-method]').selectOption('Blender');
  assert.equal(await dialog.locator('.wb-scene').count(),1);
  await dialog.locator('[data-action=expand-all]').click();
  assert.equal(await dialog.locator('.wb-scene.is-open').count(),0);
  await dialog.locator('[data-action=view-mode]').click();
  assert.equal(await draftScene().getAttribute('data-scene'),firstSceneId);
  assert.equal(await dialog.locator('.wb-nav-entry').count(),1);
  assert.equal(await dialog.locator('[data-action=next-scene]').isDisabled(),true);
  await draftScene().locator('[data-field=visual]').fill('Rocket orbit');
  await dialog.locator('[data-editor-pane=prompts]').click();
  await draftScene().locator('[data-field=blenderPrompt]').fill('Preserve the exact camera plan.');
  await dialog.locator('[data-tab=Production]').click();await dialog.locator('[data-filter-method]').selectOption('Blender');
  assert.equal(await dialog.locator('.wb-production-card').count(),1);
  await dialog.locator('[data-filter-method]').selectOption('AI Video');
  assert.equal(await dialog.locator('.wb-production-card').count(),1);
  await dialog.locator('[data-tab=Overview]').click();await dialog.locator('.wb-visual-settings summary').click();
  await dialog.locator('[data-project-field=visualStyle]').fill('Space documentary');
  await dialog.locator('[data-tab=Assets]').click();await dialog.locator('[data-action=add-asset]').click();
  await dialog.locator('[data-asset-field=name]').fill('Rocket reference');
  await dialog.locator('[data-asset-field=path]').fill('E:\\3D\\draft.blend');
  assert.equal(await page.evaluate(()=>window.writes||0),0);
  for(const width of [320,393,768,1280]){
   await page.setViewportSize({width,height:800});
   assert.equal(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1),true);
   await dialog.locator('[data-tab=Storyboard]').click();
   assert.equal(await dialog.locator('#contentStoryboard').evaluate(node=>node.scrollWidth<=node.clientWidth+1),true);
   await dialog.locator('.wb-scene').last().scrollIntoViewIfNeeded();
   assert.equal(await dialog.locator('#saveContent').evaluate(button=>{const rect=button.getBoundingClientRect();return rect.bottom<=innerHeight&&rect.top>=0}),true);
  }
  await page.setViewportSize({width:1440,height:1000});
  await dialog.locator('#saveContent').click();await dialog.waitFor({state:'hidden'});
  await page.locator('#projectGrid .content-card').filter({hasText:'Draft production'}).locator('[data-open]').click();await page.waitForURL(/project.html\?id=/);
  await page.locator('#projectTitle').filter({hasText:'Draft production'}).waitFor();
  await page.locator('#projectVoiceoverStep:not([hidden])').waitFor();
  assert.equal(await page.locator('[data-project-area="Voiceover"]').getAttribute('aria-current'),'step');
  const scriptFrame=page.frameLocator('#projectVoiceoverFrame');
  const narration=scriptFrame.getByRole('textbox',{name:'Your script',exact:true});
  await narration.waitFor();
  assert.equal(await narration.evaluate(input=>{
   const doc=input.ownerDocument;
   const recording=doc.querySelector('.result-panel').getBoundingClientRect();
   const script=doc.querySelector('.script-panel').getBoundingClientRect();
   const voice=doc.querySelector('.controls-panel').getBoundingClientRect();
   return recording.top>=script.bottom&&recording.top-script.bottom<=14&&
    Math.abs(recording.left-script.left)<=1&&Math.abs(recording.width-script.width)<=1&&
    Math.abs(voice.top-script.top)<=1&&
    doc.querySelector('#voiceFields').lastElementChild.id==='expressiveControls'&&
    !doc.querySelector('.project-voice-direction').open;
  }),true,'Recording sits directly below Script and optional Voice direction stays collapsed');
  assert.equal(await scriptFrame.getByRole('dialog',{name:'Voiceover history'}).count(),0);
  await scriptFrame.getByRole('button',{name:'History',exact:true}).click();
  await scriptFrame.getByRole('dialog',{name:'Voiceover history'}).waitFor();
  await scriptFrame.getByRole('button',{name:'Close voiceover history'}).click();
  assert.equal(await narration.isVisible(),true);
  await narration.fill('A narration for this project.');
  assert.equal(await page.locator('#useNarration').count(),0,'The misleading outer Step 2 button is removed');
  assert.equal(await scriptFrame.locator('.recording-actions #analyzeLocal').innerText(),'Next · Script & scenes');
  assert.equal(await scriptFrame.locator('.ai-script-flow').isHidden(),true,'Whisper timing belongs to Script & scenes, not Script');
  const scriptDesktop=await scriptFrame.locator('#workspace').evaluate(workspace=>{const rect=name=>{const box=workspace.querySelector(name).getBoundingClientRect();return{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width}};return{script:rect('.script-panel'),voice:rect('.controls-panel'),recording:rect('.result-panel'),overflow:document.documentElement.scrollWidth<=innerWidth+1}});
  assert.equal(scriptDesktop.overflow,true,'The Script workspace has no horizontal overflow');assert.ok(scriptDesktop.script.left<scriptDesktop.voice.left&&scriptDesktop.recording.top>=scriptDesktop.script.bottom,'Script and Recording stay together beside Voice');
  await page.screenshot({path:path.join(root,'.test-output/creator-project-script-flow.png'),fullPage:true});
  await page.setViewportSize({width:393,height:852});
  const scriptMobile=await scriptFrame.locator('#workspace').evaluate(workspace=>{const top=name=>workspace.querySelector(name).getBoundingClientRect().top;return{script:top('.script-panel'),recording:top('.result-panel'),voice:top('.controls-panel'),overflow:document.documentElement.scrollWidth<=innerWidth+1}});
  assert.equal(scriptMobile.overflow,true,'The collapsed Script workspace has no phone overflow');assert.ok(scriptMobile.script<scriptMobile.recording&&scriptMobile.recording<scriptMobile.voice,'Phone Script flow remains Script, Recording, then Voice');
  await page.setViewportSize({width:1440,height:1000});
  await narration.evaluate(()=>window.parent.postMessage({type:'invincible-open-script-timing'},location.origin));
  await page.locator('[data-project-area="Storyboard"][aria-current="step"]').waitFor();await scriptFrame.locator('html.project-timing-view').waitFor();
  assert.equal(await scriptFrame.locator('.ai-script-flow').isVisible(),true,'Script & scenes reveals Whisper timing');assert.equal(await scriptFrame.locator('.script-panel').isHidden(),true);assert.equal(await scriptFrame.locator('.controls-panel').isHidden(),true);
  const timingBox=await scriptFrame.locator('.ai-script-flow').evaluate(node=>{const box=node.getBoundingClientRect();return{top:box.top,width:box.width}});assert.ok(timingBox.top<50&&timingBox.width>=700,'Timing uses the second page instead of sitting below Script: '+JSON.stringify(timingBox));
  const timingColumns=await scriptFrame.locator('.timing-columns').evaluate(node=>({display:getComputedStyle(node).display,columns:getComputedStyle(node).gridTemplateColumns,instructions:node.querySelector('#timingInstructionsCard').getBoundingClientRect().width}));assert.equal(timingColumns.display,'grid','Animation instructions and Whisper timing use side-by-side cards');assert.ok(timingColumns.instructions>500,'Animation instructions receive the wider desktop card: '+JSON.stringify(timingColumns));
  await page.screenshot({path:path.join(root,'.test-output/creator-project-timing-flow.png'),fullPage:true});
  await scriptFrame.locator('#script').evaluate(()=>window.parent.postMessage({type:'invincible-sync-project-script',script:document.querySelector('#script').value,creativeInstructions:''},location.origin));
  await page.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('test.creator')||'{}')).some(item=>item.title==='Draft production'&&item.script==='A narration for this project.'));
  await page.evaluate(()=>localStorage.setItem('invincible.creator.script-sync.v1.owner.draft-production',JSON.stringify({version:1,accountId:'owner',projectId:'draft-production',audioAvailable:true,transcript:{duration:1,segments:[{start:0,end:1,text:'Saved timing'}]}})));
  await page.reload();await page.locator('#projectTitle').filter({hasText:'Draft production'}).waitFor();
  await page.locator('[data-project-area="Storyboard"]').click();await scriptFrame.locator('html.project-timing-view').waitFor();assert.equal(await page.locator('#projectVoiceoverStep').isVisible(),true,'A saved Whisper checkpoint opens directly from Script & scenes');
  await page.evaluate(()=>localStorage.removeItem('invincible.creator.script-sync.v1.owner.draft-production'));
  await page.locator('[data-project-area="Voiceover"]').click();
  await page.locator('[data-project-area="Storyboard"]').click();await scriptFrame.locator('html.project-timing-view').waitFor();
  assert.equal(await page.locator('#projectVoiceoverStep').isVisible(),true,'Script & scenes always opens the timing and scene-plan flow, even before a checkpoint exists');
  assert.equal(await page.locator('.project-header').getByText(/^(Studio|Script|More)$/).count(),0,'Old workbench buttons are not shown beside the project title');
  await page.locator('[data-project-area="Voiceover"]').click();
  await openArea('Overview');
  await page.locator('.wb-script summary').click();
  assert.equal(await page.locator('[data-script-draft]').inputValue(),'A narration for this project.');
  await openArea('Video Studio');
  assert.equal(await page.locator('[data-tab="Video Studio"]').getAttribute('aria-current'),'page');
  const studio=page.locator('.vs-editing-first');
  await studio.getByText('No scenes yet',{exact:true}).waitFor();
  assert.equal(await studio.locator('[data-vs-json]').isVisible(),false);
  await studio.getByRole('button',{name:'Create or import',exact:true}).click();
  assert.equal(await studio.locator('[data-vs-json]').isVisible(),true);
  await studio.getByText('Create & import',{exact:true}).click();
  await page.screenshot({path:path.join(root,'.test-output/creator-project-studio.png'),fullPage:true});
  await studio.locator('[data-empty-add]').click();
  await studio.locator('.vs-inspector').waitFor();
  assert.equal(await studio.evaluate(root=>{
   const rail=root.querySelector('.vs-scene-rail').getBoundingClientRect();
   const preview=root.querySelector('.vs-preview').getBoundingClientRect();
   const inspector=root.querySelector('.vs-inspector').getBoundingClientRect();
   const timeline=root.querySelector('.vs-editing-timeline').getBoundingClientRect();
   return rail.right<=preview.left && preview.right<=inspector.left && timeline.top>=preview.bottom;
  }),true,'Motion Studio places scenes, preview, inspector and timeline in editing order');
  for(const width of [320,390]){
   await page.setViewportSize({width,height:852});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Project Studio mobile overflow');
  }
  await page.setViewportSize({width:1440,height:1000});
  await openArea('Storyboard');
  assert.equal(await page.locator('.wb-scene').count(),1);
  assert.equal(await page.locator('[data-field=voiceoverTimestamp]').inputValue(),'00:00.125–00:04.875');
  await page.reload();await openArea('Storyboard');await page.locator('.wb-scene').waitFor();
  assert.equal(await page.locator('[data-field=voiceoverTimestamp]').inputValue(),'00:00.125–00:04.875');
  assert.equal(await page.locator('.wb-nav-timestamp').first().textContent(),'VO · 00:00.125–00:04.875');
  assert.equal(await page.locator('#projectMeta,#accessLabel').count(),0);
  assert.equal(await page.locator('#status').isVisible(),false);
  assert.equal(await page.locator('.project-header').innerText().then(text=>text.includes('@')),false);
  assert.equal(await page.locator('#shareProject').innerText(),'');
  assert.equal(await page.locator('#syncIndicator').getAttribute('data-state'),'ok');
  await page.locator('#shareProject').click();
  assert.equal(await page.locator('#shareDialog').evaluate(el=>el.open),true);
  await page.locator('#shareDialog [aria-label="Close sharing"]').click();
  fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});await page.screenshot({path:path.join(root,'.test-output/creator-project-current.png')});
  await openArea('Production');await page.locator('[data-filter-method]').selectOption('Blender');assert.equal(await page.locator('.wb-production-card').count(),1);
  await openArea('Assets');assert.equal(await page.locator('[data-asset-field=path]').inputValue(),'E:\\3D\\draft.blend');
  await page.goto(base);await page.locator('#projectGrid .content-card').filter({hasText:'Draft production'}).locator('[data-edit]').click();
  assert.equal(await dialog.locator('[data-tab=Storyboard]').getAttribute('aria-current'),'page');
  await dialog.locator('.advanced-project-setup>summary').click();
  await dialog.locator('[data-tab=Production]').click();await dialog.locator('.wb-group-create summary').click();
  await dialog.locator('[data-group-field=name]').fill('Unsaved group edit');
  await dialog.locator('.close').last().click();
  await page.locator('#projectGrid .content-card').filter({hasText:'Draft production'}).locator('[data-edit]').click();
  await dialog.locator('.advanced-project-setup>summary').click();
  await dialog.locator('[data-tab=Production]').click();await dialog.locator('.wb-group-create summary').click();
  assert.equal(await dialog.locator('[data-group-field=name]').inputValue(),'Upper assembly');
  await dialog.locator('.close').last().click();

  // Creation still uses existing Creator pipeline, owner fields and acknowledgement.
  await page.goto(base);await page.locator('#app:not([hidden])').waitFor();
  {const panelWidths=await page.locator('.creator-project-panels>.space-panel').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));assert.equal(panelWidths.length,3);assert.ok(Math.max(...panelWidths)-Math.min(...panelWidths)<1);}
  await page.screenshot({path:path.join(root,'.test-output/creator-three-panels.png')});
  for(const [width,height] of [[320,568],[390,844],[768,1024],[1280,720],[1440,900]]){
   await page.setViewportSize({width,height});
   const homeBounds=await page.evaluate(()=>({pageHeight:document.documentElement.scrollHeight,pageWidth:document.documentElement.scrollWidth,viewportHeight:innerHeight,viewportWidth:innerWidth,home:(()=>{const box=document.querySelector('.creator-home').getBoundingClientRect();return{top:box.top,bottom:box.bottom,height:box.height}})(),panels:[...document.querySelectorAll('.creator-home>*')].map(node=>{const box=node.getBoundingClientRect();return{top:box.top,bottom:box.bottom,height:box.height,scrollHeight:node.scrollHeight}})}));
   assert.ok(homeBounds.pageWidth<=homeBounds.viewportWidth+1,'Creator home has no horizontal page overflow at '+width+'x'+height+': '+JSON.stringify(homeBounds));
   assert.ok(homeBounds.pageHeight<=homeBounds.viewportHeight+1,'Creator home has no vertical page overflow at '+width+'x'+height+': '+JSON.stringify(homeBounds));
   if(width>900){
    assert.ok(homeBounds.home.bottom<=homeBounds.viewportHeight+1&&homeBounds.panels.every(panel=>panel.bottom<=homeBounds.viewportHeight+1),'Desktop Creator panels fit the current window at '+width+'x'+height+': '+JSON.stringify(homeBounds));
   }else{
    const tools=page.locator('#creatorToolsDialog');
    assert.equal(await page.locator('.tool-grid').isVisible(),false);
    const projects=await page.locator('#projectsHeading').boundingBox();
    assert.ok(projects.y+projects.height<height-50,'Projects are visible before opening tools');
    await page.locator('#openCreatorTools').click();
    await tools.waitFor();
    const tiles=await page.locator('.tool-grid>*').evaluateAll(nodes=>nodes.map(node=>{
     const {x,y,width,height}=node.getBoundingClientRect();
     return{x,y,width,height,description:getComputedStyle(node.querySelector('.tool-copy>span')).display};
    }));
    assert.equal(new Set(tiles.map(tile=>tile.x)).size,2,'Tools use two columns');
    assert.equal(new Set(tiles.map(tile=>tile.y)).size,3,'Tools use three rows');
    assert.ok(tiles.every(tile=>Math.min(tile.width,tile.height)>=48&&tile.description==='none'),'Tool shortcuts keep comfortable tap targets and show compact labels');
    await page.keyboard.press('Escape');
    await tools.waitFor({state:'hidden'});
    if(width===390){
     const open=await page.locator('#projectGrid .open-project').first().boundingBox();
     assert.ok(open.y+open.height<height-50,'The first project can be opened without scrolling on a typical phone');
    }
   }
   assert.equal(await page.locator('#addContent').isVisible(),true);
   assert.equal(await page.locator('.tool-grid').isVisible(),width>900);
   if(width===390)await page.screenshot({path:path.join(root,'.test-output/creator-home-390.png'),fullPage:true});
  }
  await page.setViewportSize({width:1440,height:1000});
  assert.equal(await page.locator('.tool-grid>*').count(),6);
  assert.equal(await page.locator('.tool-grid .tool-icon').count(),6);
  assert.ok(await page.locator('.project-home-card .project-progress-bar').count()>=1);
  {const uiQuality=await page.evaluate(()=>({toolNames:[...document.querySelectorAll('.tool-copy>strong')].every(node=>node.scrollWidth<=node.clientWidth+1),controls:[...document.querySelectorAll('.creator-home button,.creator-home a')].map(node=>Math.min(node.getBoundingClientRect().width,node.getBoundingClientRect().height)),projectTitle:parseFloat(getComputedStyle(document.querySelector('.project-home-card h3')).fontSize),toolCards:[...document.querySelectorAll('.tool-grid>*')].map(card=>{const icon=card.querySelector('.tool-icon').getBoundingClientRect(),copy=card.querySelector('.tool-copy').getBoundingClientRect(),arrow=card.querySelector('i').getBoundingClientRect();return{iconWidth:icon.width,iconLeft:icon.left,copyLeft:copy.left,arrowLeft:arrow.left,cardRight:card.getBoundingClientRect().right}})}));assert.equal(uiQuality.toolNames,true,'Creator tool names remain readable');assert.ok(Math.min(...uiQuality.controls)>=43.5,'Creator home controls meet the 44px target');assert.ok(uiQuality.projectTitle>=16,'Project titles remain readable');assert.ok(uiQuality.toolCards.every(card=>card.iconWidth>=56&&card.iconLeft<card.copyLeft&&card.copyLeft<card.arrowLeft&&card.arrowLeft<card.cardRight),'Desktop tool cards use the available width: large icon, copy, then action');}
  {const denseCards=await page.evaluate(()=>{const grid=document.querySelector('#projectGrid'),source=grid.querySelector('.project-home-card'),clones=Array.from({length:6},()=>{const clone=source.cloneNode(true);grid.append(clone);return clone}),cards=[...grid.querySelectorAll('.project-home-card')],fits=cards.every(card=>[...card.children].every(child=>child.getBoundingClientRect().bottom<=card.getBoundingClientRect().bottom+1)),rows=new Set(cards.map(card=>Math.round(card.getBoundingClientRect().top))).size;clones.forEach(clone=>clone.remove());return{fits,rows}});assert.equal(denseCards.fits,true,'Dense project cards keep every action inside its card');assert.ok(denseCards.rows>=2,'Dense project grid creates multiple contained rows');}
  await page.getByRole('button',{name:/Map Editor/}).click();
  assert.equal(await page.locator('#toolDialog').evaluate(node=>node.open),true);
  assert.ok(await page.locator('#toolProjectList a').count()>=1);
  await page.locator('#toolDialog [value=cancel]').first().click();
  await page.getByRole('button',{name:/Map Editor/}).click();await page.locator('#toolNewProject').click();await page.locator('[name=title]').fill('Gaganyaan production');
  await page.locator('[name=instructions]').fill('Use a clear map opening and preserve the supplied narration.');
  assert.equal(await page.locator('#contentDetails').evaluate(node=>node.open),false);
  await page.locator('.advanced-project-setup>summary').click();
  assert.deepEqual(await page.locator('#contentStoryboard .wb-tabs button').evaluateAll(nodes=>nodes.map(node=>node.dataset.tab)),['Storyboard','Production','Assets','Overview','Maps','Clips']);
  assert.equal(await page.locator('#contentStoryboard [data-paste]').isVisible(),true);
  await page.locator('#contentStoryboard [data-tab=Overview]').click();
  await page.locator('#contentStoryboard .wb-script summary').click();
  await page.locator('#contentStoryboard [data-script-draft]').fill('Existing manual draft');
  await page.locator('#contentStoryboard [data-tab=Storyboard]').click();
  await page.evaluate(()=>window.failSave=true);await page.locator('#saveContent').click();
  await page.locator('#contentSaveError').filter({hasText:'Save failed'}).waitFor();
  assert.equal(await page.locator('#contentDialog').evaluate(node=>node.open),true);
  await page.evaluate(()=>window.failSave=false);await page.locator('#saveContent').click();await page.waitForURL(/project.html\?id=/);
  await page.locator('#projectTitle').filter({hasText:'Gaganyaan production'}).waitFor();await openArea('Storyboard');
  const projectId=new URL(page.url()).searchParams.get('id');
  assert.equal((await stored()).notes,'Use a clear map opening and preserve the supplied narration.');
  assert.equal(await page.locator('.project-workspace-nav [data-project-area]').count(),7);
  assert.equal(await page.locator('#saveAndReturn').isVisible(),true);
  const stamp=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  const table='Voiceover\tVisual / Animation\tAssets Required\tTimeline\tTimestamp\n'+Array.from({length:16},(_,i)=>'भारत का मिशन '+(i+1)+'!\t'+(i===0?'Gaganyaan upper assembly को orbit में दिखाएं. Start with a wide view of the complete spacecraft, then move the camera slowly around the Crew Module and Service Module. Preserve realistic proportions and show the protective structure clearly. Keep the background dark, use soft cyan rim lighting, and finish with a stable three-quarter view. Do not show liftoff or add new objects.':'Camera '+(i+1))+'\tLVM3 model\t'+(i*4)+'–'+(i*4+4)+'s\t'+stamp(i*4)+'.125–'+stamp(i*4+4)+'.875').join('\n');
  const paste=page.locator('#projectStoryboard [data-paste]');
  await paste.fill(table);await page.locator('[data-action=preview]').click();
  assert.match(await page.locator('.wb-preview article').first().textContent(),/00:00.125–00:04.875/);
  assert.equal(await page.locator('.wb-preview article').count(),16);assert.equal(await page.locator('.wb-scene').count(),0);
  await page.locator('[data-action=import]').click();
  assert.equal(await page.locator('.wb-scene').count(),1);
  assert.equal(await page.locator('.wb-nav-entry').count(),16);
  assert.equal(await page.locator('.wb-nav-entry [data-select-scene] strong').first().innerText(),'01');
  assert.equal(await page.locator('.wb-nav-preview').count(),16);
  assert.equal(await page.locator('.wb-nav-heading').count(),1);
  assert.equal(await page.locator('.desktop-nav').isVisible(),true);
  assert.equal(await page.locator('.desktop-nav a').count(),10);
  assert.equal(await page.locator('.compact-apps-trigger').isVisible(),false);
  await page.locator('[data-copy-text=voiceover]').click();
  assert.equal(await page.evaluate(()=>window.copied),await page.locator('[data-field=voiceover]').inputValue());
  assert.equal(await page.locator('.wb-nav-entry [data-select-scene]').first().getAttribute('data-scene-status'),'planned');
  assert.equal(await page.locator('[data-pane=prompts]').isVisible(),false);
  assert.equal(await page.locator('[data-pane=progress]').isVisible(),false);
  // Default scene work stays inside the viewport; oversized content stays readable in the editor.
  for(const [width,height] of [[1440,1000],[1366,768],[1280,720],[1024,768],[393,852],[320,700]]){
   await page.setViewportSize({width,height});
   fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});await page.screenshot({path:path.join(root,'.test-output','creator-approved-'+width+'.png')});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true,'No page scrolling at '+width+'x'+height);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   assert.equal(await page.locator('[data-editor-pane=plan]').isVisible(),true);
   if(width<701){await page.locator('[data-action=toggle-filters]').click();assert.equal(await page.locator('[data-filter-method]').isVisible(),true);await page.locator('[data-action=toggle-filters]').click();}
   assert.equal(await page.locator('.wb-nav-list').evaluate(el=>getComputedStyle(el).scrollbarColor),'rgb(40, 86, 106) rgb(11, 21, 29)');
   if(width>=1280)assert.equal(await page.locator('.wb-scene-content').evaluate(el=>el.clientHeight>=300),true,'Project toolbar leaves a usable editor viewport at '+width+'x'+height);
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.locator('[data-editor-pane=prompts]').click();
  await page.locator('[data-prompt-key]').selectOption('videoPrompt');
  await page.locator('.wb-scene [data-field=videoPrompt]').fill('Preserve camera and scale.');
  await page.locator('[data-action=copy-field]').click();
  assert.equal(await page.evaluate(()=>window.copied),'Preserve camera and scale.');
  await page.locator('.wb-scene [data-field=videoPrompt]').fill('');
  await page.locator('[data-editor-pane=progress]').click();
  assert.equal(await page.locator('[data-check=voiceoverReady]').isVisible(),true);
  await page.locator('[data-editor-pane=plan]').click();
  fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});
  await page.screenshot({path:path.join(root,'.test-output/creator-focus-viewport.png')});

  assert.equal(await page.locator('.wb-column-head,.wb-row').count(),0);
  await page.locator('[data-field=voiceoverTimestamp]').fill('00:00.250–00:04.900');
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/'+id]?.scenes?.[0]?.voiceoverTimestamp==='00:00.250–00:04.900',projectId);
  await page.reload();await openArea('Storyboard');await page.locator('.wb-scene').waitFor();
  assert.equal(await page.locator('[data-field=voiceoverTimestamp]').inputValue(),'00:00.250–00:04.900');
  assert.equal(await page.locator('[data-field=timing]').inputValue(),'0–4s');
  const firstIdBefore=await page.locator('.wb-scene').getAttribute('data-scene');
  await page.locator('[data-action=next-scene]').click();
  assert.equal(await page.locator('.wb-number strong').innerText(),'02');
  await page.locator('[data-action=view-mode]').click();
  assert.equal(await page.locator('.wb-scene').count(),16);
  assert.equal(await page.locator('.wb-scene.is-open').count(),0);
  await page.locator('[data-action=view-mode]').click();
  assert.equal(await page.locator('.wb-number strong').innerText(),'02');
  await page.locator('[data-scene-jump]').selectOption(firstIdBefore);
  // Navigator drag reorders canonical scene IDs and keeps the selected scene.
  const nav=()=>page.locator('.wb-nav-entry');
  await nav().nth(0).locator('[data-drag]').dragTo(nav().nth(1).locator('[data-drag]'));
  assert.equal(await page.locator('.wb-scene [data-field=voiceover]').inputValue(),'भारत का मिशन 1!');
  await nav().nth(1).locator('[data-drag]').dragTo(nav().nth(0).locator('[data-drag]'));
  await page.locator('[data-action=view-mode]').click();
  assert.equal(await page.locator('.wb-scene').count(),16);
  const scene=i=>page.locator('#projectStoryboard .wb-scene').nth(i);
  assert.equal(await scene(0).locator('[data-field=voiceover]').inputValue(),'भारत का मिशन 1!');
  assert.equal(await scene(15).locator('[data-field=timing]').inputValue(),'60–64s');
  assert.equal(await page.locator('.setup-stack,.importer,#fullScript').count(),0);
  await openArea('Overview');
  await page.locator('.wb-script summary').click();
  assert.equal(await page.locator('[data-script-draft]').inputValue(),'Existing manual draft');
  await page.locator('.wb-visual-settings summary').click();
  await page.locator('[data-project-field=visualStyle]').fill('Cinematic documentary');
  await page.locator('[data-project-field=aspectRatio]').selectOption('16:9');
  await page.locator('[data-action=copy-brief]').click();
  assert.equal(errors.length,0,errors.join('\n'));
   assert.match(await page.locator('.wb-status').innerText(),/Generator brief copied/);
   await page.waitForFunction(()=>window.copied?.includes('FULL RECORDING VOICEOVER'));
  assert.match(await page.evaluate(()=>window.copied),/FULL RECORDING VOICEOVER\nभारत का मिशन 1!/);
  assert.match(await page.evaluate(()=>window.copied),/INVINCIBLE DOCUMENTARY MOTION STANDARD/);
  await openArea('Storyboard');
  assert.match(await page.evaluate(()=>window.copied),/Video Prompt \| Timestamp \|/);
  assert.match(await page.evaluate(()=>window.copied),/00:00.250–00:04.900/);
  // Duplicate paste is reviewed but cannot append identical rows.
  await page.locator('.wb-import summary').click();await paste.fill(table.replace('00:00.125–00:04.875','00:00.250–00:04.900'));await page.locator('[data-action=preview]').click();
  assert.match(await page.locator('[data-mapped-preview]').innerText(),/16 duplicates skipped/);
  assert.equal(await page.locator('[data-action=import]').isDisabled(),true);
  await page.locator('.wb-import summary').click();
  await page.setViewportSize({width:1440,height:1600});
  await page.locator('#projectStoryboard').scrollIntoViewIfNeeded();
  await page.evaluate(()=>{
   window.creatorDragEvents=[];
   for(const type of ['dragstart','dragover','drop','dragend'])document.querySelector('#projectStoryboard').addEventListener(type,event=>{
    if(type!=='dragover'||window.creatorDragEvents.length<12)window.creatorDragEvents.push({type,tag:event.target.tagName,scene:event.target.closest('[data-scene]')?.dataset.scene});
   });
  });
  await scene(0).locator('[data-drag]').dragTo(scene(1).locator('[data-drag]'));
  assert.equal(await scene(0).locator('[data-field=voiceover]').inputValue(),'भारत का मिशन 2!',JSON.stringify(await page.evaluate(()=>window.creatorDragEvents)));
  await scene(1).locator('[data-drag]').dragTo(scene(0).locator('[data-drag]'));
  assert.equal(await scene(0).locator('[data-field=voiceover]').inputValue(),'भारत का मिशन 1!');
  await page.setViewportSize({width:1440,height:1000});
  for(const i of [0,2,10])await scene(i).locator('[data-method=Blender]').check();
  await scene(0).locator('[data-method="AI Video"]').check();await scene(1).locator('[data-method="AI Video"]').check();
  const firstId=await scene(0).getAttribute('data-scene'),thirdId=await scene(2).getAttribute('data-scene');
  await page.locator('[data-filter-method]').selectOption('Blender');
  await page.locator('[data-action=view-mode]').click();
  assert.equal(await page.locator('.wb-nav-entry').count(),3);
  assert.equal(await page.locator('.wb-number strong').innerText(),'01');
  await page.locator('[data-action=next-scene]').click();
  assert.equal(await page.locator('.wb-number strong').innerText(),'03');
  await page.locator('[data-action=next-scene]').click();
  assert.equal(await page.locator('.wb-number strong').innerText(),'11');
  await page.locator('[data-action=previous-scene]').click();
  assert.equal(await page.locator('.wb-number strong').innerText(),'03');
  await page.locator('[data-filter-search]').fill('no matching scene anywhere');
  assert.equal(await page.locator('.wb-scene').count(),0);
  await page.locator('[data-filter-search]').fill('');
  assert.equal(await page.locator('.wb-number strong').innerText(),'03');
  await page.locator('[data-filter-method]').selectOption('All');
  await page.locator('[data-action=view-mode]').click();

  await scene(0).locator('[data-action=expand]').click();
  await scene(0).locator('[data-field=blenderPrompt]').fill('Animate the rocket for four seconds.');
  await scene(0).locator('[data-action=copy]').click();assert.equal(await page.evaluate(()=>window.copied),'Animate the rocket for four seconds.');
  await openArea('Production');assert.equal(await page.locator('#focusEditor').count(),0);await page.locator('[data-filter-method]').selectOption('Blender');assert.equal(await page.locator('.wb-production-card').count(),3);
  await page.locator('.wb-group-create summary').click();await page.locator('[data-new-group]').fill('Gaganyaan upper assembly');
  await page.locator('[data-action=add-group]').click();await page.locator('.wb-group-create summary').click();
  await page.locator('[data-group-field=blenderFile]').fill('E:\\3D\\MY\\Gaganyaan\\upper.blend');
  const groupId=await page.locator('[data-group]').getAttribute('data-group');
  for(const id of [firstId,thirdId]){
   const card=page.locator('.wb-production-card[data-scene="'+id+'"]');
   if(await card.locator('[data-action=expand]').getAttribute('aria-expanded')!=='true')await card.locator('[data-action=expand]').click();await card.locator('[data-field=animationGroupId]').selectOption(groupId);
  }
  const card=page.locator('.wb-production-card[data-scene="'+firstId+'"]');
  if(await card.locator('[data-action=expand]').getAttribute('aria-expanded')!=='true')await card.locator('[data-action=expand]').click();
  // Only the active scene displays Blender progress controls.
  for(const phase of ['started','modeling','animation','rendering','ready'])await card.locator('[data-task="'+phase+'"]').click();
  await page.waitForFunction(id=>Object.values(JSON.parse(localStorage.getItem('test.creator')||'{}')).some(item=>item.id===id&&item.animationGroups?.[0]?.production?.ready),projectId);
  let saved=await stored();assert.equal(saved.scenes[0].completed,false);assert.equal(saved.scenes[2].completed,false);
  assert.equal(saved.animationGroups[0].blenderFile,'E:\\3D\\MY\\Gaganyaan\\upper.blend');
  await page.locator('[data-filter-assets]').selectOption('Ready');
  assert.equal(await page.locator('.wb-production-card').count(),2);
  assert.equal(await page.locator('[data-filter-method]').inputValue(),'Blender');
  await page.locator('[data-filter-search]').fill('upper.blend');
  assert.equal(await page.locator('.wb-production-card').count(),2);
  await page.locator('[data-filter-search]').fill('');
  await page.locator('[data-filter-assets]').selectOption('All');
  await page.locator('[data-filter-method]').selectOption('AI Video');assert.equal(await page.locator('.wb-production-card').count(),2);
  const mixed=page.locator('.wb-production-card[data-scene="'+firstId+'"]');if(await mixed.locator('[data-action=expand]').getAttribute('aria-expanded')!=='true')await mixed.locator('[data-action=expand]').click();await mixed.locator('[data-task=ready]').click();
  if(await mixed.locator('[data-action=expand]').getAttribute('aria-expanded')!=='true')await mixed.locator('[data-action=expand]').click();await mixed.locator('[data-check=voiceoverReady]').check();await mixed.locator('[data-check=editingDone]').check();
  await mixed.locator('[data-field=sceneState]').count().then(count=>assert.equal(count,1)); // completion is now editable directly in the production table
  await openArea('Storyboard');await scene(0).locator('[data-field=sceneState]').selectOption('Completed');
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/'+id]?.scenes[0].completed,projectId);
  await page.reload();await openArea('Storyboard');await page.locator('.wb-scene').first().waitFor();assert.equal(await scene(0).locator('[data-field=sceneState]').inputValue(),'Completed');
  assert.equal(await page.locator('.wb-nav-entry [data-select-scene]').first().getAttribute('data-scene-status'),'completed');
  await page.screenshot({path:path.join(root,'.test-output/creator-status-rail.png')});
  await page.locator('[data-action=view-mode]').click();
  await openArea('Production');assert.equal(await page.locator('#focusEditor').count(),0);await page.locator('[data-filter-method]').selectOption('Blender');assert.equal(await page.locator('.wb-production-card').count(),3);
  await page.locator('[data-filter-method]').selectOption('Editing');assert.equal(await page.locator('.wb-production-card').count(),16);
  await openArea('Overview');await page.locator('.wb-script summary').click();
  const original=await page.locator('[data-canonical-script]').textContent();
  const updated=original.replace('भारत का मिशन 1!','Changed narration');
  await page.locator('[data-script-draft]').fill(updated);await page.locator('[data-action=review-script]').click();
  assert.equal((await stored()).scenes[0].voiceover,'भारत का मिशन 1!');
  await page.locator('[data-action=apply-script]').click();await page.locator('.wb-script summary').click();
  assert.match(await page.locator('[data-canonical-script]').textContent(),/^Changed narration/);
  // Asset metadata and associations survive reload; local references are never file URLs.
  await openArea('Assets');await page.locator('[data-action=add-asset]').click();
  await page.locator('[data-asset-field=name]').fill('Crew Module');await page.locator('[data-asset-field=path]').fill('E:\\3D\\MY\\Gaganyaan\\crew.blend');
  await page.locator('[data-associate-group]').check();await page.locator('[data-asset-field=status]').selectOption('Ready');
  assert.equal(await page.locator('.wb-asset a').count(),0);await page.locator('[data-copy-path]').click();
  assert.equal(await page.evaluate(()=>window.copied),'E:\\3D\\MY\\Gaganyaan\\crew.blend');
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/'+id]?.assets?.[0]?.status==='Ready',projectId);
  await page.reload();await openArea('Storyboard');await openArea('Assets');assert.equal(await page.locator('[data-asset-field=name]').inputValue(),'Crew Module');
  // Markdown, mapping, voiceover only, inline edits, reorder, duplication and insertion.
  await openArea('Storyboard');
  if(await page.locator('.wb-focus-layout').count())await page.locator('[data-action=view-mode]').click();
  await page.locator('.wb-import summary').click();
  await paste.fill('| Scene | Duration | Voiceover | Character Prompt | Image Prompt | Video Prompt | Timestamp |\n|---|---|---|---|---|---|---|\n| 17 | 7 | Markdown voice | Person | Still | Motion | 01:04.875–01:11.875 |');
  await page.locator('[data-action=preview]').click();await page.locator('[data-action=import]').click();assert.equal(await page.locator('.wb-scene').count(),17);
  assert.equal(await scene(16).locator('[data-field=voiceover]').inputValue(),'Markdown voice');
  assert.equal(await scene(16).locator('[data-field=voiceoverTimestamp]').inputValue(),'01:04.875–01:11.875');
  await scene(16).locator('[data-action=expand]').click();assert.equal(await scene(16).locator('[data-field=videoPrompt]').inputValue(),'Motion');
  await scene(16).locator('[data-action=duplicate]').click();assert.equal(await page.locator('.wb-scene').count(),18);
  await scene(17).locator('[data-action=insert]').click();assert.equal(await page.locator('.wb-scene').count(),19);
  await scene(18).locator('[data-action=remove]').click();await page.getByRole('dialog').getByRole('button',{name:'Confirm',exact:true}).click();assert.equal(await page.locator('.wb-scene').count(),18);
  if(await scene(17).locator('[data-action=expand]').getAttribute('aria-expanded')!=='true')await scene(17).locator('[data-action=expand]').click();
  await scene(17).locator('[data-action=up]').click();assert.equal(await scene(16).locator('[data-field=voiceover]').inputValue(),'Markdown voice');
  fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});
  await page.screenshot({path:path.join(root,'.test-output/creator-production-desktop.png'),fullPage:true});
  await page.setViewportSize({width:393,height:852});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await page.screenshot({path:path.join(root,'.test-output/creator-production-mobile.png'),fullPage:true});
  await page.setViewportSize({width:1440,height:1000});
  // Failed autosave retains a recoverable draft and retries after refresh.
  await page.evaluate(()=>window.failSave=true);
  if(await scene(1).locator('[data-action=expand]').getAttribute('aria-expanded')!=='true')await scene(1).locator('[data-action=expand]').click();
  await scene(1).locator('[data-field=visual]').fill('Recovered camera direction');
  await page.locator('#status').filter({hasText:'draft is kept'}).waitFor();
  assert.equal(await page.locator('#syncIndicator').getAttribute('data-state'),'error');await page.reload();await openArea('Storyboard');
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/'+id]?.scenes[1].visual==='Recovered camera direction',projectId);
  // Explicit scene completion bypasses optional bookkeeping and persists through the normal save flow.
  const direct={id:'direct-completion',title:'Direct completion',ownerUid:'owner',ownerEmail:'owner@example.com',editorEmails:[],animationGroups:[{id:'shared',name:'Shared animation',production:{}}],assets:[{id:'pending-asset',name:'Unregistered render',status:'Not Started',sceneIds:['direct-1'],groupIds:['shared']}],scenes:[1,2].map(n=>({id:'direct-'+n,duration:5,voiceover:'Scene '+n,visual:'Finished outside the app',assets:'Local files',productionMethods:['Blender','AI Video'],animationGroupId:'shared',sceneState:'Planned',completed:false,voiceoverReady:false,editingDone:false,production:{},checklist:[{id:'task-'+n,text:'Optional task',done:false}]}))};
  await page.evaluate(item=>{const data=JSON.parse(localStorage.getItem('test.creator'));data['creatorProjects/'+item.id]=item;localStorage.setItem('test.creator',JSON.stringify(data));},direct);
  await page.goto(base+'project.html?id=direct-completion');await openArea('Storyboard');await page.locator('.wb-scene').waitFor();
  const directSaved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/direct-completion']);
  await page.locator('[data-field=sceneState]').selectOption('Completed');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/direct-completion'].scenes[0].completed);
  assert.equal(await page.locator('[data-action=complete-scene]').textContent(),'Completed');
  assert.equal(await page.locator('.wb-nav-entry [data-select-scene]').first().getAttribute('data-scene-status'),'completed');
  await page.reload();await openArea('Storyboard');await page.getByRole('button',{name:'Reopen scene',exact:true}).waitFor();
  await page.getByRole('button',{name:'Reopen scene',exact:true}).click();
  assert.equal(await page.locator('[data-field=sceneState]').inputValue(),'Planned');
  await page.getByRole('button',{name:'Complete scene',exact:true}).click();
  await page.locator('[data-action=next-scene]').click();
  for(const size of [{width:1366,height:768},{width:393,height:852},{width:320,height:700}]){
   await page.setViewportSize(size);
   const button=page.getByRole('button',{name:'Complete scene',exact:true});
   assert.equal(await button.evaluate(el=>{const r=el.getBoundingClientRect(),editor=el.closest('.wb-scene').getBoundingClientRect();return r.height>=44&&r.width>=120&&r.bottom<=innerHeight&&r.top>=0&&Math.abs(editor.right-r.right)<100&&el.contains(document.elementFromPoint(r.right-10,r.top+r.height/2));}),true,'Bottom-right completion stays reachable at '+size.width);
   const scroll=page.locator('.wb-scene-content');await scroll.evaluate(el=>el.scrollTop=el.scrollHeight);
   assert.equal(await button.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),true);
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.evaluate(()=>window.failSave=true);
  await page.getByRole('button',{name:'Complete scene',exact:true}).click();
  assert.equal(await page.locator('[data-field=sceneState]').inputValue(),'Completed');
  await page.locator('#status').filter({hasText:'draft is kept'}).waitFor();
  await page.reload();await openArea('Storyboard');await page.locator('.wb-scene').waitFor();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('test.creator'))['creatorProjects/direct-completion'].scenes.every(s=>s.completed));
  assert.equal(await page.locator('#sceneProgress').textContent(),'100%');
  const finished=await directSaved();
  assert.deepEqual(finished.animationGroups,direct.animationGroups);assert.deepEqual(finished.assets,direct.assets);
  for(const item of finished.scenes){assert.equal(item.voiceoverReady,false);assert.equal(item.editingDone,false);assert.deepEqual(item.production,{});assert.equal(item.checklist[0].done,false);}
  await page.locator('[data-field=sceneState]').selectOption('Planned');
  assert.equal(await page.locator('[data-action=complete-scene]').textContent(),'Complete');
  await page.locator('[data-field=sceneState]').selectOption('Completed');
  await page.locator('[data-action=view-mode]').click();
  assert.equal(await page.locator('[data-action=complete-scene]').count(),0,'Collapsed scenes do not add repeated footers');
  await scene(0).locator('[data-action=expand]').click();
  await scene(0).getByRole('button',{name:'Reopen scene',exact:true}).click();
  await scene(0).getByRole('button',{name:'Complete scene',exact:true}).click();
  await page.screenshot({path:path.join(root,'.test-output/creator-direct-completion.png'),fullPage:true});
  // Untouched legacy records retain completed state, prompts, metadata and script.
  const legacy={id:'legacy',title:'Legacy',ownerUid:'owner',ownerEmail:'owner@example.com',editorEmails:[],notes:'Keep notes',hook:'Keep hook',script:'Keep draft',custom:{keep:true},scenes:[{id:'old',duration:8,voiceover:'Legacy narration',completed:true,imageDone:true,imagePrompt:'Original prompt',imageAssetUrl:'https://example.com/image',custom:'keep'}]};
  await page.evaluate(item=>{const data=JSON.parse(localStorage.getItem('test.creator'));data['creatorProjects/legacy']=item;localStorage.setItem('test.creator',JSON.stringify(data));},legacy);
  await page.goto(base+'project.html?id=legacy');await openArea('Storyboard');await page.locator('.wb-scene').waitFor();assert.equal(await scene(0).locator('[data-field=sceneState]').inputValue(),'Completed');
  assert.equal(await scene(0).locator('[data-field=imagePrompt]').inputValue(),'Original prompt');
  await openArea('Overview');await page.locator('.wb-script summary').click();
  assert.equal(await page.locator('[data-script-draft]').inputValue(),'Keep draft');
  await openArea('Storyboard');
  for(const width of [320,393,768,1280,1920]){
   await page.setViewportSize({width,height:900});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'No horizontal overflow at '+width);
   assert.equal(await page.locator('.wb-scene').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   await openArea('Production');
   if(width<701&&!await page.locator('[data-filter-method]').isVisible())await page.locator('[data-action=toggle-filters]').click();
   await page.locator('[data-filter-method]').selectOption('All');
   if(width<701){await page.locator('[data-action=toggle-filters]').click();assert.equal(await page.locator('[data-field=sceneState]').isVisible(),true);}
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await openArea('Storyboard');
  }
  fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});
  await page.screenshot({path:path.join(root,'.test-output/creator-workbench-desktop.png'),fullPage:true});
  await page.setViewportSize({width:393,height:852});await page.screenshot({path:path.join(root,'.test-output/creator-workbench-mobile.png'),fullPage:true});
  await page.goto(base);
  await page.getByRole('link',{name:/^Motion Studio/}).click();
  await page.getByRole('heading',{name:'Motion Studio',exact:true}).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('studio'),'motion');
  assert.equal(await page.locator('#contentDialog').evaluate(node=>node.open),false,'Motion Studio does not start a new project');
  assert.equal(await page.locator('#addContent').isHidden(),true,'Only Creator Studio exposes the guided New project action');
  const legacyCard=page.locator('#projectGrid .project-home-card').filter({hasText:'Legacy'});await legacyCard.waitFor();
  for(const width of [320,393,1280]){await page.setViewportSize({width,height:850});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Motion Studio project picker fits at '+width);}
  await page.setViewportSize({width:1280,height:850});await page.screenshot({path:path.join(root,'.test-output/motion-studio-project-picker.png'),fullPage:true});
  await legacyCard.getByRole('button',{name:/Open in Motion Studio/}).click();
  await page.getByRole('button',{name:'Legacy',exact:true}).waitFor();
  await page.getByRole('heading',{name:'Motion Studio',exact:true}).waitFor();
  assert.equal(await page.locator('[data-project-area="Video Studio"]:not([data-tool-mode])').getAttribute('aria-current'),'step');
  await page.evaluate(()=>{
   const data=JSON.parse(localStorage.getItem('test.creator'));
   data['creatorProjects/legacy'].updatedAt=100;
   const draft=Object.values(data).find(item=>item.title==='Draft production');if(draft)draft.updatedAt=90;
   localStorage.setItem('test.creator',JSON.stringify(data));
  });
  await page.getByLabel('Recent projects',{exact:true}).click();
  const recent=page.locator('#recentProjectList a');
  await recent.first().waitFor();
  assert.equal(await recent.first().getAttribute('href'),'project.html?id=legacy&area=Video+Studio');
  const other=recent.filter({hasText:'Draft production'});if(await other.count()){await other.click();await page.getByRole('button',{name:'Draft production',exact:true}).waitFor();assert.equal(await page.locator('[data-project-area="Video Studio"]:not([data-tool-mode])').getAttribute('aria-current'),'step');}
  assert.deepEqual(errors,[]);console.log('Creator creation, 16-scene import, queues, shared Blender tasks, independent completion, script review, assets, Markdown, reload/draft recovery, legacy compatibility and responsive layouts passed.');
 }catch(error){
  fs.mkdirSync(path.join(root,'.test-output'),{recursive:true});
  for(const page of browser.contexts().flatMap(context=>context.pages())){console.error(await page.locator('#status').innerText().catch(()=>''));await page.screenshot({path:path.join(root,'.test-output/creator-failure.png'),fullPage:true}).catch(()=>{});}
  throw error;
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
