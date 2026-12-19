import {directions,subjectOf,frameURL,directionBrief,labelPNG,saveLook,importLook} from './creative-direction.js';
import {SCENE_TEMPLATES,TEMPLATE_THEMES,applySceneTemplate} from './scene-templates.js?v=2026121906';
import {BUILTIN_MODELS, CAMERA_FIELDS, MODEL_FIELDS, MAX_MODELS, modelMotion, trainStage} from './three-scene.js';
import {DEFAULT_PARALLAX,trainTemplate} from './parallax.js';
import {mountObjectEditor} from './object-editor.js?v=2026120607';
import {createDefaultMap} from '../map-defaults.js?v=2026110903';
import {appendProjectMaps,arrangeScenes,upgradeVideo,resizeScene} from './composition.js?v=2026120607';
import {emptyBattlefield} from './battlefield.js?v=2026111014';
import {decodeVoiceover,audioClipsForManifest,findAudioClip} from './audio.js?v=2026112201';
import {validateManifest} from './model.js?v=2026120607';
import {mapDraft} from './adapters.js?v=2026121203';
import {mountMapEditor} from '../map-editor.js?v=2026121301';
import {safeRelativeAssetPath} from '../map-editor-model.js?v=2026120607';
import {mountBattlefieldEditor} from './battlefield-editor.js?v=2026111014';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=(name,key,value,min=0,max=600,step=.1)=>`<label>${name}<input type="number" data-assembly-prop="${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
function templateFields(recipe){
 return recipe.fields.map(([key,label,max,initial])=>`<label>${esc(label)}<input data-template-value="${key}" maxlength="${max}" value="${esc(initial||'')}" autocomplete="off"></label>`).join('')+(recipe.media?'':`<label>Scene duration (seconds)<input data-template-duration type="number" min="2" max="60" step=".1" value="${recipe.seconds}"></label>`);
}
function downloadArt(blob,name){
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function creativePanel(m,s){
 const key=subjectOf(m,s)||'science';
 return `<details data-creative><summary>Art direction & assets</summary>
 <label>Reference<select data-direction>${Object.entries(directions).map(([id,[name]])=>`<option value="${id}" ${id===key?'selected':''}>${name}</option>`).join('')}</select></label>
 <a data-ref-link target="_blank" rel="noopener" href="${frameURL(key)}"><img loading="lazy" style="width:100%" alt="Open four reference frames" src="${frameURL(key)}"></a>
 <p class="vs-help" data-rule>${esc(directions[key][3])}</p>
 <label>Subject or label<input data-object maxlength="180" placeholder="e.g. Kingdom of Mysore"></label>
 <label>Asset format<select data-format><option value="auto">Suggest a medium</option><option value="png">Transparent PNG</option><option value="depth">2.5D layers</option><option value="model">3D model · GLB</option></select></label>
 <button data-compose="brief-asset">Prepare asset brief</button>
 <textarea data-asset-text hidden readonly rows="8" style="width:100%"></textarea>
 ${s?`<button data-compose="label-png">Download scene label · PNG</button>
 <p class="vs-help">Save the selected scene’s styling for other templates in this video. Save the video to keep it.</p>
 <label>Theme name<input data-look maxlength="80"></label>
 <label>What worked<input data-lesson maxlength="300" placeholder="e.g. Hold on the crest before the route appears"></label>
 <label>Optional accent override<input data-accent maxlength="7" placeholder="#e7bf64"></label>
 <button data-compose="save-look">Save scene theme</button>`:''}
 <details><summary>Move themes between videos</summary>
 ${m.visualStylePresets?.length?`<label>Saved theme<select data-move-theme>${m.visualStylePresets.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select></label>
 <button data-compose="export-look">Download theme</button>`:''}
 <label>Import theme<input type="file" accept=".json" data-theme-file></label>
 <button data-compose="import-look">Add to this video</button></details></details>`;
}
function templatePanel(selectedScene,m){
 return `<details data-template-panel><summary>Scene templates</summary><label>Composition<select data-template-kind>${SCENE_TEMPLATES.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label><label style="display:none">Visual theme<select data-template-theme><option value="auto">Auto · match project or scene type</option>${[...TEMPLATE_THEMES,...(m.visualStylePresets||[])].map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select></label>${selectedScene?.engineType==='image'?'<label style="display:none" data-template-cover><input type="checkbox" data-use-cover checked> Use selected image as background</label>':''}<div data-template-fields class="vs-grid">${templateFields(SCENE_TEMPLATES[0])}</div><p class="vs-help" data-template-note>Append an editable scene without changing existing timing. Match its duration to narration when needed.</p><button data-compose="add-template">Add template</button></details>`;
}
function stageControls(stage,assets,modelId){
 const selected=stage.models.find(model=>model.id===modelId)??stage.models[0];
 const models=assets.filter(asset=>asset.kind==='glb');
 const name=model=>model.preset??models.find(asset=>asset.id===model.assetId)?.name??'GLB model';
 const fields=(prefix,keys,pose)=>Object.entries(keys).map(([key,[min,max]])=>
  number(({yaw:'Turn (°)',tilt:'Tilt (°)',zoom:'Zoom',x:'Left / right',z:'Near / far',y:'Height',scale:'Scale'})[key],prefix+'.'+key,pose[key],min,max,.01)).join('');
 const poses=(prefix,keys,motion)=>['from','to'].map(end=>
  `<fieldset><legend>${end==='from'?'Start':'End'}</legend><div class="vs-grid">${fields(prefix+'.'+end,keys,motion[end])}</div></fieldset>`).join('');
 return `<details><summary>3D camera</summary>${poses('stage.camera',CAMERA_FIELDS,stage.camera)}</details>
  <details><summary>3D models</summary>
   <div class="vs-actions"><label>Model<select data-stage-source>
    ${BUILTIN_MODELS.map(p=>`<option value="preset:${p}">${p}</option>`).join('')}
    ${models.map(a=>`<option value="asset:${esc(a.id)}">${esc(a.name)}</option>`).join('')}
   </select></label><button data-compose="stage-add" ${stage.models.length>=MAX_MODELS?'disabled':''}>Add model</button></div>
   ${selected?`<div class="vs-actions"><label>Edit model<select data-stage-model>
    ${stage.models.map(m=>`<option value="${esc(m.id)}" ${m.id===selected.id?'selected':''}>${esc(name(m))}</option>`).join('')}
   </select></label><button data-compose="stage-remove">Remove model</button></div>${poses('stage.model',MODEL_FIELDS,selected)}`:''}
  </details>`;
}
const catalogUrl=new URL('../asset-libraries/index.json',import.meta.url);
let libraryCatalogPromise=null;
export async function loadAssetLibraryCatalog(url=catalogUrl){
 const response=await fetch(url);
 if(!response.ok)throw Error('Asset library catalog could not load.');
 const data=await response.json();
 if(data?.format!=='invincible-asset-library-catalog'||data.version!==1||!Array.isArray(data.libraries))throw Error('Invalid asset library catalog.');
 return data.libraries;
}
export function mountAssembly(root,api){
 const {getManifest,setManifest,saveMapDraft,getProject,getFile,putFile,deleteFile,importFiles,run,status,getTime,setTime,releaseRenderer,previewManifest}=api;
 let modelId='',selected=api.session.selected||'',audioSelected='',pending=null,reviewMarkup='',focused=null,editor=null,focusScene=null,returnTime=0,closed=false,catalog=null,mapReviewQueue=[],mapReviewTotal=0;
 const studio=root.closest('.video-studio');
 const objectRoot=document.createElement('section');
 objectRoot.className='vs-object-editor';
 (studio.querySelector('.vs-editing-timeline')||studio.querySelector('.vs-preview')).append(objectRoot);
 const objects=mountObjectEditor(objectRoot,{canvas:root.closest('.video-studio').querySelector('canvas'),getScene:()=>focused?null:scene(),getManifest,getTime,setTime,run,pause:api.pause,seek:()=>previewManifest(getManifest()),change:async(fn,replacement)=>{const m=replacement||await upgrade();if(fn)fn(m.scenes.find(s=>s.id===selected));await apply(m);}});
 const lockNavigation=value=>root.closest('.production-workbench')?.querySelectorAll('[data-tab]').forEach(b=>b.disabled=value);
 const mapAssets=()=>getProject()?.historicalMap?.visual?.assets||[];
 const upgrade=async()=>{const m=getManifest();if(m.schemaVersion===2)return structuredClone(m);const file=m.audio&&await getFile(m.audio.fileId),duration=file?(await decodeVoiceover(file)).duration:0;return upgradeVideo(m,duration);};
 const scene=()=>getManifest().scenes.find(s=>s.id===selected);
 async function ensureCatalog(){
  if(catalog)return catalog;
  libraryCatalogPromise??=loadAssetLibraryCatalog().catch(err=>{libraryCatalogPromise=null;throw err;});
  catalog=await libraryCatalogPromise;
  return catalog;
 }
 function populateLibrarySelect(){
  if(!catalog||closed)return;
  const select=root.querySelector('[data-asset-library]'),note=root.querySelector('[data-asset-library-note]');
  if(!select)return;
  const current=select.value;
  select.innerHTML=catalog.map(lib=>`<option value="${esc(lib.id)}">${esc(lib.title)}</option>`).join('')||'<option value="">No libraries registered</option>';
  if(current&&catalog.some(l=>l.id===current))select.value=current;
  const active=catalog.find(l=>l.id===select.value)||catalog[0];
  if(note)note.textContent=active?`${active.description} Choose artwork inside Edit scene.`:'No reusable artwork libraries configured.';
 }
 function render(){if(closed||focused)return;const openDetails=new Set([...root.querySelectorAll('details[open]')].map(n=>n.querySelector('summary')?.textContent));const m=getManifest(),s=scene(),audioOwner=findAudioClip(m,audioSelected),a=audioOwner?.clip;api.session.selected=selected;
  root.innerHTML=`<div class="vs-assembly-header"><strong>Scenes</strong><label>Add scene<select data-add-kind><option value="graphic">Canvas / explainer</option><option value="parallax">2.5D · Train template</option><option value="three">3D · Train stage</option><option value="map">Map</option><option value="battlefield">Battlefield</option></select></label><button data-compose="add">Add scene</button></div><div class="vs-actions"><button data-compose="maps">Use project maps</button><label class="vs-upload">Add image / video<input data-compose-media type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"></label></div><div class="vs-scene-list">${m.scenes.map((s,i)=>`<button data-compose-select="${esc(s.id)}" aria-label="Clip ${i+1}: ${esc(s.name||s.engineType)}, ${s.startSeconds.toFixed(1)} to ${(s.startSeconds+s.durationSeconds).toFixed(1)} seconds, ${esc(s.engineType)}" aria-pressed="${selected===s.id}"><span class="vs-scene-code">C${i+1}</span><span class="vs-scene-copy"><strong>${esc(s.name||s.engineType)}</strong><small>${s.startSeconds.toFixed(1)}–${(s.startSeconds+s.durationSeconds).toFixed(1)}s · ${esc(s.engineType)}</small></span></button>`).join('')||'<p class="vs-help">Add a scene or copy maps from this project to begin.</p>'}</div>
  ${s?`<section class="vs-inspector"><h3>Selected scene</h3><label>Name<input data-assembly-prop="name" value="${esc(s.name||s.engineType)}" maxlength="200"></label><div class="vs-actions"><button data-compose="up">Move up</button><button data-compose="down">Move down</button><button data-compose="duplicate">Duplicate</button><button data-compose="remove">Remove</button>${s.engineType==='graphic'?'<button data-compose="convert-map">Convert to Map</button>':s.engineType==='map'?'<button data-compose="convert-graphic">Convert to Canvas</button>':''}</div><div class="vs-grid">${number('Duration (seconds)','duration',s.durationSeconds,1/30)}<label>Transition<select data-assembly-prop="transition"><option value="cut" ${s.transition?.type!=='fade'?'selected':''}>Cut</option><option value="fade" ${s.transition?.type==='fade'?'selected':''}>Fade through background</option></select></label>${number('Fade seconds','fade',s.transition?.durationSeconds||0,0,s.durationSeconds/2)}${s.engineType==='video'?number('Source trim start','trim',s.engineData.trimStart):''}${s.engineData.project||s.engineData.sourceId?number('Map source start','sourceStart',s.engineData.sourceStart):''}${['image','video'].includes(s.engineType)?`<label>Framing<select data-assembly-prop="fit"><option ${s.engineData.fit==='contain'?'selected':''}>contain</option><option ${s.engineData.fit==='cover'?'selected':''}>cover</option></select></label>`:''}</div>${s.engineType==='graphic'?`<label>Title text<textarea data-assembly-prop="text">${esc(s.overlays.find(o=>o.type==='text')?.text||'')}</textarea></label>`:''}${['map','battlefield'].includes(s.engineType)?'<button data-compose="edit">Edit scene</button>':''}${s.engineType==='three'?stageControls(s.engineData,m.assets,modelId):''}<div class="vs-actions"><label>Overlay artwork<select data-overlay-art>${m.assets.filter(a=>a.kind!=='glb').map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}</select></label><button data-compose="add-overlay">Add image overlay</button></div><p class="vs-help">Overlay placement and motion can be refined in the complete video JSON. Timing changes are reviewed below before applying. Voiceover keeps its position; scene sounds move with the scene.</p></section>`:''}
  ${templatePanel(s,m)}${creativePanel(m,s)}<details><summary>Audio</summary><div class="vs-grid"><label>Type<select data-audio-role><option value="voiceover">Voice</option><option value="music">Music</option><option value="effect">Sound effect</option></select></label><label class="vs-upload">Add recording<input data-compose-audio type="file" accept=".mp3,.wav,audio/mpeg,audio/wav" multiple></label></div><div class="vs-audio-list">${audioClipsForManifest(m).map(a=>`<button data-compose-audio-select="${esc(a.id)}" aria-pressed="${a.id===audioSelected}">${esc(a.name)}<small>${esc(a.role)} · ${a.startSeconds.toFixed(1)}–${(a.startSeconds+a.durationSeconds).toFixed(1)}s</small></button>`).join('')}${m.audio?'<p class="vs-help">An existing voiceover is loaded. Adding audio retains it as the first voice track.</p>':''}</div>${a?`<h4>${esc(a.name)}</h4><div class="vs-grid">${number(audioOwner.scene?'Start in scene':'Timeline start','audio.startSeconds',a.startSeconds)}${number('Source trim start','audio.trimStart',a.trimStart)}${number('Duration','audio.durationSeconds',a.durationSeconds,1/48000)}${number('Volume','audio.gain',a.gain,0,2,.05)}${a.role!=='voiceover'?`<label>Repeat sound<select data-assembly-prop="audio.loop"><option value="false" ${!a.loop?'selected':''}>Off</option><option value="true" ${a.loop?'selected':''}>Loop</option></select></label>${a.loop?number('Loop source length','audio.sourceDurationSeconds',a.sourceDurationSeconds,1/48000):''}`:''}${number('Fade in','audio.fadeIn',a.fadeIn)}${number('Fade out','audio.fadeOut',a.fadeOut)}</div><button data-compose="remove-audio-clip">Remove recording</button>`:''}</details><details><summary>Reusable artwork</summary><div class="vs-actions"><select data-asset-library aria-label="Reusable artwork library"><option value="">Loading libraries…</option></select><button data-compose="load-asset-library">Load artwork library</button></div><p class="vs-help" data-asset-library-note>Choose a reusable artwork library, with source and rights notes. Choose formation artwork inside Edit scene.</p></details><div data-compose-review></div>`;
  const templatePanelNode=root.querySelector('[data-template-panel]');
  root.querySelector('.vs-scene-list').before(templatePanelNode,root.querySelector('[data-creative]'));
  if(pending)root.querySelector('[data-compose-review]').innerHTML=reviewMarkup;
  if(root.closest('.vs-editing-first')){
   const addTools=document.createElement('details');
   addTools.className='vs-add-tools';
   addTools.innerHTML='<summary>＋ Add scene or media</summary>';
   const heading=root.querySelector('.vs-assembly-header');
   heading.querySelector('strong').remove();
   addTools.append(heading,heading.nextElementSibling);
   root.prepend(addTools);
   const inspector=root.querySelector('.vs-inspector');
   if(inspector){
    const settings=document.createElement('details');
    settings.className='vs-scene-settings';
    settings.innerHTML='<summary>⚙ Scene settings</summary>';
    inspector.before(settings);
    settings.append(inspector);
   }
   const rail=document.createElement('div');
   rail.className='vs-scene-rail';
   for(const child of [...root.children])if(!child.matches('.vs-inspector'))rail.append(child);
   const title=document.createElement('h3');
   title.textContent='Scenes';
   rail.prepend(title);
   root.prepend(rail);
   root.closest('.video-studio').toggleAttribute('data-empty-scenes',!m.scenes.length);
  }
  for(const details of root.querySelectorAll('details'))if(openDetails.has(details.querySelector('summary')?.textContent))details.open=true;
  objects.sync();
  if(catalog)populateLibrarySelect();
  else ensureCatalog().then(populateLibrarySelect).catch(()=>{});
 }
 function review(next,label){
  validateManifest(next,{mapAssets:mapAssets()});const current=getManifest(),changes=[];
  const timing=s=>`${s.startSeconds.toFixed(2)}–${(s.startSeconds+s.durationSeconds).toFixed(2)}s`;
  for(const s of next.scenes){const old=current.scenes.find(a=>a.id===s.id);if(!old||timing(old)!==timing(s))changes.push(`${s.name||s.engineType}: ${old?timing(old):'new'} → ${timing(s)}`);}
  for(const s of current.scenes)if(!next.scenes.some(a=>a.id===s.id))changes.push(`${s.name||s.engineType}: removed`);
  for(const a of audioClipsForManifest(next)){const old=audioClipsForManifest(current).find(c=>c.id===a.id);if(old&&JSON.stringify(a)!==JSON.stringify(old))changes.push(`${a.name}: ${timing(old)} → ${timing(a)}; source trim ${a.trimStart.toFixed(2)}s, volume ${a.gain}, fades ${a.fadeIn.toFixed(2)} / ${a.fadeOut.toFixed(2)}s`);}
  pending=next;reviewMarkup=`<p>${esc(label)} ${label.startsWith('Change recording')?'Other recordings keep their positions.':'Voiceover keeps its position; scene sounds follow their scenes.'}</p>${changes.length?'<ul>'+changes.map(c=>`<li>${esc(c)}</li>`).join('')+'</ul>':''}<div class="vs-actions"><button data-compose="apply-change">Apply change</button><button data-compose="discard-change">Discard</button></div>`;
  root.querySelector('[data-compose-review]').innerHTML=reviewMarkup;
  revealReview();
 }
 function revealReview(){
  if(matchMedia('(max-width:700px)').matches)root.closest('.video-studio').dataset.mobilePanel='scenes';
  const panel=root.querySelector('[data-compose-review]');
  panel?.scrollIntoView({block:'nearest'});
  panel?.querySelector('[data-compose=apply-change]')?.focus({preventScroll:true});
 }
 async function apply(next){validateManifest(next,{mapAssets:mapAssets()});await setManifest(next);pending=null;render();}
 async function openEditor(){const m=await upgrade(),s=m.scenes.find(s=>s.id===selected);returnTime=getTime();await releaseRenderer();objects.sync();lockNavigation(true);focusScene=s;focused=m;objects.sync();root.closest('.video-studio').classList.add('vs-focusing');root.closest('.video-studio').dataset.editorKind=s.engineType;
  const continuing=mapReviewQueue.length>0,reviewNote=continuing?`<p class="vs-help"><strong>Review generated map ${mapReviewTotal-mapReviewQueue.length+1} of ${mapReviewTotal}.</strong> Save or discard to continue automatically.</p>`:'';
  root.innerHTML=reviewNote+`<div class="vs-actions"><button data-compose="finish-edit">Save scene & ${continuing?'continue':'return'}</button><button data-compose="cancel-edit">Discard & ${continuing?'continue':'return'}</button></div><div data-focused-editor></div>`;const host=root.querySelector('[data-focused-editor]');
  if(s.engineType==='battlefield')editor=mountBattlefieldEditor(host,{scene:s,assets:m.assets,onChange:()=>run(async()=>{await previewManifest(m);}).catch(()=>{})});
  else {const full=s.engineData.project||m.mapSources?.find(source=>source.id===s.engineData.sourceId)?.project||mapDraft(s.engineData.animation,s.engineData.geometryReviewed,mapAssets()),p=structuredClone({scenes:full.scenes.map(s=>({id:s.id,duration:s.duration})),historicalMap:full.historicalMap});p.id=getProject()?.id;p.aspectRatio=m.aspectRatio;s.engineData={project:p,sourceStart:s.engineData.sourceStart||0};editor=mountMapEditor(host,{getProject:()=>p,onChange:()=>{},embeddedScene:true,initialTime:s.engineData.sourceStart+Math.max(0,returnTime-s.startSeconds),onAdvanced:()=>status('Map tools are available here. Use Save scene & return to finish.')});}
 }
 function focusedMapDraft(){
  if(focusScene?.engineType!=='map')return null;
  if(editor?.busy)throw Error('Wait for the current map edit to finish, then save again.');
  const current=getManifest();
  const next=structuredClone(current.schemaVersion===2?current:focused);
  const index=next.scenes.findIndex(s=>s.id===focusScene.id);
  next.scenes[index]=structuredClone(focusScene);
  const data=next.scenes[index].engineData;
  const {scenes,historicalMap}=data.project;
  data.project={scenes:scenes.map(({id,duration})=>({id,duration})),historicalMap};
  return next;
 }
 async function closeEditor(save){
  const closedId=focusScene?.id,mapDraftToSave=save?focusedMapDraft():null;
  if(mapDraftToSave)await saveMapDraft(mapDraftToSave);
  const next=mapDraftToSave?getManifest():focused;
  editor?.destroy();editor=null;focused=null;focusScene=null;lockNavigation(false);root.closest('.video-studio').classList.remove('vs-focusing');await releaseRenderer();setTime(returnTime);if(save&&!mapDraftToSave)await setManifest(next);else await previewManifest(getManifest());render();
  if(mapReviewQueue.length){mapReviewQueue=mapReviewQueue.filter(id=>id!==closedId);const nextMap=mapReviewQueue.find(id=>getManifest().scenes.some(scene=>scene.id===id&&scene.engineType==='map'));if(nextMap){selected=nextMap;setTime(scene().startSeconds);render();await openEditor();return;}mapReviewQueue=[];mapReviewTotal=0;root.dispatchEvent(new CustomEvent('invincible-map-review-complete',{bubbles:true}));}
 }
 async function startMapReview(){mapReviewQueue=getManifest().scenes.filter(scene=>scene.engineType==='map').map(scene=>scene.id);mapReviewTotal=mapReviewQueue.length;if(!mapReviewQueue.length)return false;selected=mapReviewQueue[0];setTime(scene().startSeconds);render();await openEditor();return true;}
 root.addEventListener('click',e=>{if(e.target.closest('[data-focused-editor]'))return;const select=e.target.closest('[data-compose-select]'),audio=e.target.closest('[data-compose-audio-select]'),action=e.target.closest('[data-compose]')?.dataset.compose;
  if(select){if(pending){status('Apply or discard the pending change first.');revealReview();return;}selected=select.dataset.composeSelect;setTime(scene().startSeconds);render();run(()=>previewManifest(getManifest()));return;}
  if(audio){audioSelected=audio.dataset.composeAudioSelect;render();return;}if(!action)return;
  run(async()=>{
   if(action==='apply-change'&&pending){const next=pending;await saveMapDraft(next);await apply(getManifest());return;}if(action==='discard-change'){pending=null;render();return;}
   if(action==='finish-edit'||action==='cancel-edit'){await closeEditor(action==='finish-edit');return;}
   if(pending){revealReview();throw Error('Apply or discard the pending change first.');}
   if(action==='export-look'){
    const preset=getManifest().visualStylePresets.find(t=>t.id===root.querySelector('[data-move-theme]').value);
    downloadArt(new Blob([JSON.stringify(preset)],{type:'application/json'}),'Studio-theme.json');return;
   }
   if(action==='brief-asset'||action==='label-png'){
    const object=root.querySelector('[data-object]').value;
    if(action==='export-look'){
    const preset=getManifest().visualStylePresets.find(t=>t.id===root.querySelector('[data-move-theme]').value);
    downloadArt(new Blob([JSON.stringify(preset)],{type:'application/json'}),'Studio-theme.json');return;
   }
   if(action==='brief-asset'){
     const area=root.querySelector('[data-asset-text]');
     area.value=directionBrief(getManifest(),{subject:root.querySelector('[data-direction]').value,format:root.querySelector('[data-format]').value,object});
     area.hidden=false;area.focus();area.select();return;
    }
    const blob=await labelPNG(getManifest(),scene(),object);
    downloadArt(blob,'Scene-label.png');return;
   }
   if(action==='edit'){await openEditor();return;}const m=await upgrade(),s=m.scenes.find(s=>s.id===selected),i=m.scenes.indexOf(s);
   if(action==='load-asset-library'){
    const libraries=await ensureCatalog(),chosenId=root.querySelector('[data-asset-library]')?.value||libraries[0]?.id;
    const entry=libraries.find(l=>l.id===chosenId);if(!entry||!safeRelativeAssetPath(entry.path))throw Error('Choose a valid reusable artwork library.');
    const response=await fetch(new URL(entry.path,catalogUrl));if(!response.ok)throw Error(`Asset library ${entry.title||entry.id} could not load.`);
    const library=await response.json();if(library?.format!=='invincible-map-assets'||!Array.isArray(library.assets))throw Error('Invalid asset library file format.');
    for(const asset of library.assets)if(!m.assets.some(a=>a.url===asset.url))m.assets.push({id:m.assets.some(a=>a.id===asset.id)?crypto.randomUUID():asset.id,name:asset.name,url:asset.url,credit:asset.credit||entry.title||'Reusable artwork library.'});
    await apply(m);return;
   }
   if(action==='import-look'){
    const file=root.querySelector('[data-theme-file]').files[0];
    if(!file||file.size>32768)throw Error('Choose a Studio theme JSON file up to 32 KB.');
    await apply(importLook(m,await file.text()));status('Theme imported. Save your video to keep it.');return;
   }
   if(action==='save-look'){
    const read=id=>root.querySelector('[data-'+id+']').value.trim();
    await apply(saveLook(m,s,read('look'),read('lesson'),read('accent')));
    status('Theme added to Scene templates. Save your video to keep it.');return;
   }
   if(action==='add-template'){
    const templateId=root.querySelector('[data-template-kind]').value;
    const values=Object.fromEntries([...root.querySelectorAll('[data-template-value]')].map(el=>[el.dataset.templateValue,el.value]));
    const next=applySceneTemplate(m,{templateId,themeId:root.querySelector('[data-template-theme]').value,useCover:!!root.querySelector('[data-use-cover]')?.checked,values,duration:root.querySelector('[data-template-duration]')?.value,selectedId:selected,mapAssets:mapAssets()});
    const previous=selected,previousTime=getTime();
    if(next.scenes.length>m.scenes.length){selected=next.scenes.at(-1).id;setTime(next.scenes.at(-1).startSeconds);}
    try{await apply(next);status('Template added. Preview and save the video.');}catch(error){selected=previous;setTime(previousTime);render();throw error;}return;
   }
   if(action==='maps'){const next=appendProjectMaps(m,getProject());review(next,`Append ${next.scenes.length-m.scenes.length} map scenes as independent copies?`);return;}
   if(action==='add'){const choice=root.querySelector('[data-add-kind]').value;
    const kind=choice==='parallax'?'graphic':choice;
    const data=kind==='three'?trainStage():choice==='parallax'?{background:'#bad7e1',parallax:{...DEFAULT_PARALLAX}}:kind==='battlefield'?emptyBattlefield():kind==='map'?{project:{scenes:[{id:crypto.randomUUID(),duration:5}],historicalMap:createDefaultMap()},sourceStart:0}:{};const row={id:crypto.randomUUID(),name:kind==='three'?'3D train':choice==='parallax'?'2.5D train':kind==='battlefield'?'Battlefield':kind==='map'?'Map':'Title',startSeconds:0,durationSeconds:5,engineType:kind,engineData:data,overlays:choice==='parallax'?trainTemplate(5):kind==='graphic'?[{id:crypto.randomUUID(),type:'text',text:'Your story',fontSize:64}]:[]};const previous=selected,previousTime=getTime();
    const next=arrangeScenes(m,[...m.scenes,row],{mapAssets:mapAssets()});
    selected=row.id;if(kind==='three')setTime(next.scenes.at(-1).startSeconds);
    try{await apply(next);}catch(error){selected=previous;setTime(previousTime);render();await previewManifest(getManifest()).catch(()=>{});throw error;}return;}
   if(s?.engineType==='three'&&['stage-add','stage-remove'].includes(action)){
    const stage=s.engineData;
    if(action==='stage-add'){
     const source=root.querySelector('[data-stage-source]').value;
     const model=modelMotion(crypto.randomUUID(),source.startsWith('preset:')?{preset:source.slice(7)}:{assetId:source.slice(6)});
     stage.models.push(model);modelId=model.id;
    }else{
     const target=root.querySelector('[data-stage-model]').value;
     stage.models=stage.models.filter(model=>model.id!==target);modelId=stage.models[0]?.id||'';
    }
    await apply(m);return;
   }
   if(action==='add-overlay'){if(!s)throw Error('Select a scene first.');const assetId=root.querySelector('[data-overlay-art]').value;if(!assetId)throw Error('Add artwork to your video from the shared library first.');s.overlays.push({id:crypto.randomUUID(),type:'image',assetId,x:.5,y:.5,width:.2,height:.2});await apply(m);return;}
   if(action==='remove-audio-clip'){const owner=findAudioClip(m,audioSelected);if(owner.scene)owner.scene.audioClips=owner.scene.audioClips.filter(a=>a.id!==audioSelected);else m.audioClips=m.audioClips.filter(a=>a.id!==audioSelected);audioSelected='';review(m,'Remove this recording from the timeline?');return;}
   if(!s)return;
   if(action==='convert-map'&&s.engineType==='graphic'){
    s.engineType='map';
    s.engineData={project:{scenes:[{id:s.id,duration:s.durationSeconds}],historicalMap:createDefaultMap()},sourceStart:0};
    review(m,'Convert this Canvas scene to Map? Its start, duration and overlay layers stay in place. The Canvas background will be replaced.');
    return;
   }
   if(action==='convert-graphic'&&s.engineType==='map'){
    s.engineType='graphic';s.engineData={};
    review(m,'Convert this Map scene to Canvas? Its start, duration and overlay layers stay in place. Map camera keys and geographic layers will be removed from this scene.');
    return;
   }
   if(action==='up'&&i>0)[m.scenes[i-1],m.scenes[i]]=[m.scenes[i],m.scenes[i-1]];
   if(action==='down'&&i<m.scenes.length-1)[m.scenes[i+1],m.scenes[i]]=[m.scenes[i],m.scenes[i+1]];
   if(action==='duplicate'){const copy=structuredClone(s);copy.id=crypto.randomUUID();for(const clip of copy.audioClips||[])clip.id=crypto.randomUUID();copy.name=(copy.name||s.engineType)+' copy';m.scenes.splice(i+1,0,copy);}
   if(action==='remove')m.scenes.splice(i,1);
   if(['up','down','duplicate','remove'].includes(action))review(arrangeScenes(m,m.scenes,{mapAssets:mapAssets()}),'Update scene order and timing?');
  });
 });
 root.addEventListener('change',e=>{if(e.target.closest('[data-focused-editor]'))return;const target=e.target,key=target.dataset.assemblyProp;
  if(target.matches('[data-direction]')){
   const link=root.querySelector('[data-ref-link]');
   link.href=link.querySelector('img').src=frameURL(target.value);
   root.querySelector('[data-rule]').textContent=directions[target.value][3];
   root.querySelector('[data-asset-text]').hidden=true;return;
  }
  if(target.matches('[data-template-kind]')){
   const recipe=SCENE_TEMPLATES.find(t=>t.id===target.value);
   const cover=root.querySelector('[data-template-cover]');
   if(cover)cover.style.display=recipe.media||recipe.photo||recipe.study?'none':'';
   root.querySelector('[data-template-theme]').closest('label').style.display=recipe.study?'none':'';
   root.querySelector('[data-template-fields]').innerHTML=templateFields(recipe);
   root.querySelector('[data-template-note]').textContent=recipe.photo?'Reuses the selected image in a new framed scene. Use only approved artwork.':recipe.media?'Adds labels to the selected photo or video. Use only approved media and credits.':'Append an editable scene without changing existing timing. Match its duration to narration when needed.';
   return;
  }
  if(target.matches('[data-stage-model]')){modelId=target.value;render();return;}
  if(target.matches('[data-asset-library]')){populateLibrarySelect();return;}
  // A programmatic change followed by blur must not cancel the user's Apply click.
  if(key?.startsWith('audio.')&&findAudioClip(pending||{},audioSelected)?.clip?.[key.slice(6)]===Number(target.value))return;
  if(!key&&!target.matches('[data-compose-audio],[data-compose-media]'))return;run(async()=>{
   if(pending){revealReview();throw Error('Apply or discard the pending change first.');}const m=await upgrade(),s=m.scenes.find(s=>s.id===selected);
   if(target.matches('[data-compose-audio]')&&importFiles){await importFiles([...target.files],{role:root.querySelector('[data-audio-role]').value});render();return;}
   if(target.matches('[data-compose-media]')&&importFiles){await importFiles([...target.files],{addScenes:true});render();return;}
   if(target.matches('[data-compose-audio]')){
    const role=root.querySelector('[data-audio-role]').value,files=[...target.files],decoded=[],addedIds=[];
    for(const file of files)decoded.push({file,buffer:await decodeVoiceover(file),id:crypto.randomUUID()});
    try{
     for(const item of decoded){addedIds.push(item.id);m.audioClips.push({id:item.id,fileId:item.id,name:item.file.name,role,startSeconds:getTime(),trimStart:0,durationSeconds:item.buffer.duration,gain:1,fadeIn:0,fadeOut:0});putFile(item.id,item.file);}
     await apply(m);status('Recording added. Save keeps original media on this device.');
    }catch(error){for(const fid of addedIds)deleteFile?.(fid);throw error;}
    return;
   }
   if(target.matches('[data-compose-media]')){const file=target.files[0];if(!file)return;if(file.size>100*1024*1024||!['image/png','image/jpeg','image/webp','video/mp4','video/webm'].includes(file.type))throw Error('Choose PNG/JPEG/WebP or MP4/WebM, up to 100 MB.');const id=crypto.randomUUID(),video=file.type.startsWith('video/');let duration=5;
    if(video){const v=document.createElement('video'),url=URL.createObjectURL(file);try{v.preload='metadata';await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Clip metadata timed out.')),15000);v.onloadedmetadata=()=>{clearTimeout(timer);resolve();};v.onerror=()=>{clearTimeout(timer);reject(Error('Cannot decode this clip.'));};v.src=url;});duration=v.duration;if(!Number.isFinite(duration)||duration<=0)throw Error('Invalid clip duration.');}finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(url);}}
    const prevSelected=selected;m.assets.push({id,name:file.name,fileId:id});const row={id:crypto.randomUUID(),name:file.name,startSeconds:0,durationSeconds:duration,engineType:video?'video':'image',engineData:{assetId:id,fit:'contain',...(video?{trimStart:0}:{})},overlays:[]};selected=row.id;const next=arrangeScenes(m,[...m.scenes,row],{mapAssets:mapAssets()});putFile(id,file);try{await apply(next);}catch(error){selected=prevSelected;deleteFile?.(id);throw error;}status(video?'Clip added. Its original audio is muted; add a recording in Audio.':'Image added.');return;
   }
   if(key.startsWith('audio.')){const a=findAudioClip(m,audioSelected)?.clip;if(!a)return;if(key==='audio.loop'){a.loop=target.value==='true';if(a.loop)a.sourceDurationSeconds=a.durationSeconds;else delete a.sourceDurationSeconds;}else a[key.slice(6)]=Number(target.value);review(m,'Change recording timing or volume?');return;}if(!s)return;
   if(key.startsWith('stage.')&&s.engineType==='three'){
    const [,kind,end,field]=key.split('.');
    const motion=kind==='camera'?s.engineData.camera:s.engineData.models.find(model=>model.id===root.querySelector('[data-stage-model]').value);
    motion[end][field]=target.valueAsNumber;
    await apply(m);return;
   }
   if(key==='name')s.name=target.value;else if(key==='duration')Object.assign(s,resizeScene(s,Number(target.value)));else if(key==='transition')s.transition={type:target.value,durationSeconds:target.value==='fade'?Math.min(.3,s.durationSeconds/2):0};else if(key==='fade')s.transition={type:'fade',durationSeconds:Number(target.value)};else if(key==='trim')s.engineData.trimStart=Number(target.value);else if(key==='sourceStart')s.engineData.sourceStart=Number(target.value);else if(key==='fit')s.engineData.fit=target.value;else if(key==='text'){const title=s.overlays.find(o=>o.type==='text');if(title)title.text=target.value;else s.overlays.push({id:crypto.randomUUID(),type:'text',text:target.value,fontSize:64});}
   review(arrangeScenes(m,m.scenes,{mapAssets:mapAssets()}),'Apply selected scene changes?');
  });
 });
 render();return {sync:render,highlight:()=>objects.highlight(),startMapReview,focusedMapDraft,addObject(type){
  if(focused||pending||closed)return false;
  if(!scene()){
   const target=getManifest().scenes.find(item=>getTime()>=item.startSeconds&&getTime()<item.startSeconds+item.durationSeconds)||getManifest().scenes[0];
   if(!target)return false;
   selected=target.id;
   setTime(target.startSeconds);
   render();
  }
  return objects.add(type);
 },get selectedId(){return selected;},get pending(){return !!pending;},get mapFocused(){return focusScene?.engineType==='map';},get focused(){return !!focused;},destroy(){closed=true;lockNavigation(false);editor?.destroy();objects.destroy();},select(id){selected=id;render();}};
}
