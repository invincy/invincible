import {invincibleMotionDirection} from './video-studio/adichimp-context.js?v=2026121301';
import {styleControls,labelControls,informationControls} from './map-documentary-ui.js?v=2026120607';
import {applyPresentationPreset} from './map-defaults.js?v=2026110903';
import {initializeMapProject,imagePlacementCorners} from './map-defaults.js?v=2026110903';
import {resolveMapAsset,uploadMapAsset} from './map-assets-client.js?v=2026112201';
import {cameraPreset,surfacePosition,locationVisible} from './map-globe.js';
import {validateMap,sceneTimeline,durationOf,productionId,mapFrame} from './history-model.js?v=2026120607';
import {visualMap,icons,uid,imageCorners,moveLayer,scenePackage,appendScenePackage,assetLibrary,importAssetLibrary} from './map-editor-model.js?v=2026120607';
import {createHistoryPlayer,downloadBlob,sizeMapFrame} from './history-player.js?v=2026120607';
import {mapStyles,defaultTerrain} from './map-style-library.js?v=2026111506';
import {readAnimation,compileAnimation,animationBrief} from './map-animation-import.js?v=2026120607';
import {mapLibraryPanel,instructionPanel,mapExportPanel,handleMapExport} from './map-editor-panels.js?v=2026120607';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,text)=>`<button type="button" data-edit="${action}">${text}</button>`;
const number=(label,key,value,min,max,step='any')=>`<label>${label}<input type="number" data-prop="${key}" value="${esc(typeof value==='number'?Number(value.toFixed(6)):value)}" min="${min}" max="${max}" step="${step}"></label>`;
const jsonDownload=(value,name)=>downloadBlob(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),name);
const cliopatriaSource='https://github.com/Seshat-Global-History-Databank/cliopatria/tree/v0.2.1';
const cliopatriaLicense='https://creativecommons.org/licenses/by/4.0/';
const cliopatriaFile=new URL('./history-data/cliopatria-south-asia-v021.json',import.meta.url);

export function mountMapEditor(root,{getProject,onChange,onAdvanced,initialTime=0,embeddedScene=false}){
 let sharedMedia=[];
 let referenceCatalog, referenceMatches=[], referenceYear;
 const project=getProject(),initialized=initializeMapProject(project);let spec=visualMap(project.historicalMap),player,disposed=false,selected='',armed='',route=[],drag=null,pendingPosition=null,localPreview=null,playing=false,working=false,editingAsset='';let pendingFile=null,pendingUploadId='';
 const undo=[],redo=[];
 root.classList.add('history-workspace','visual-map-editor');
 root.innerHTML=`<div class="history-heading"><div><span class="eyebrow">CREATOR / MAPS</span><h2>Map Editor</h2><p>Import timed animation, choose your map and render.</p></div><div class="history-controls">${button('open-instructions','Import animation')}${button('open-library','Map library')}${button('advanced','Advanced / recording')}</div></div>
 <p data-editor-status role="status" aria-live="polite">Loading map…</p>${instructionPanel()}${mapLibraryPanel()}
 <nav class="space-panel-links" aria-label="Map Editor panels"><button type="button" data-map-panel="tools">Tools</button><button type="button" data-map-panel="stage">Map</button><button type="button" data-map-panel="sidebar">Layers</button></nav>
 <div class="map-editor-layout space-panels" tabindex="0" aria-label="Map Editor panels"><aside class="space-panel map-editor-tools"><details data-style-panel><summary>Style</summary><div data-presentation-controls data-preset="${spec.presentation?.presetId||''}">${styleControls(spec)}</div></details><label>Map view<select data-projection><option value="mercator">Flat map</option><option value="globe">Globe</option></select></label><p data-projection-note></p><div class="map-editor-toolbar">${Object.keys(icons).map(k=>`<button type="button" draggable="true" data-tool="${k}">${icons[k]} ${k}</button>`).join('')}${button('label','Label')}${button('route','Draw route')}${button('finish','Finish route')}${button('cancel','Cancel tool')}${button('undo','Undo')}${button('redo','Redo')}</div>
 </aside><section class="map-editor-stage space-panel"><div data-map class="history-map" tabindex="0" role="region" aria-label="Editable geographic canvas"></div>
 <div class="history-controls">${button('play','Play')}${button('pause','Pause')}<output data-time>0.0s</output>${button('capture','Add camera keyframe')}${button('scene-export','Export scene')}</div>
 <input data-seek aria-label="Map timeline" type="range" min="0" max="${durationOf(project)}" step="0.05" value="0">${mapExportPanel()}
 <div class="history-scene-track">${sceneTimeline(project).map((r,i)=>`<button type="button" data-time-jump="${r.start}">S${i+1}<small>${r.start}–${r.end}s</small></button>`).join('')}</div>
 <details><summary>Camera & keyframes</summary><div class="map-fields" data-camera-fields></div><div class="history-controls">${button('fly-in','Globe fly-in')}${button('orbit','360° orbit')}</div><small>Presets replace camera keyframes for the scene at the playhead. Undo restores them.</small><div data-keyframes></div><label>Camera script (JSON keyframes)<textarea data-camera-script spellcheck="false" aria-label="Camera script"></textarea></label>${button('camera-script','Apply camera script')}<small>Each keyframe uses sceneId, offset in seconds, center [longitude, latitude], zoom, bearing, pitch and optional easing: smooth, linear or hold. The script replaces camera keyframes only.</small></details>
 <details><summary>Import / export</summary><p>Map JSON preserves scene IDs. A scene package appends a new scene with fresh IDs. Existing scenes stay intact.</p><input data-import type="file" accept=".json,application/json" aria-label="Import map or scene JSON">${button('export','Download map JSON')}<textarea data-json aria-label="Map specification" spellcheck="false"></textarea>${button('apply','Apply map JSON')}</details>
 </section><aside class="map-editor-sidebar space-panel"><details open><summary>Layers · top first</summary><div data-layers class="map-layer-list"></div><div data-inspector></div></details>
 <details><summary>Information graphics</summary><div data-information-controls>${informationControls(spec,project)}</div></details><details data-assets><summary>Images & 3D assets</summary><button type="button" data-edit="shared-library">Browse shared cloud library</button><select data-shared-media aria-label="Shared cloud artwork"></select><button type="button" data-edit="shared-place">Place shared artwork</button><label>Upload to shared library (up to 100 MB)<input data-upload-file type="file" accept="image/png,image/jpeg,image/webp,.glb"></label>${button('upload','Upload and place file')}<p>Files upload to the same private library used by Studio.</p><p>Drag a file onto the map to choose its position, then provide its durable HTTPS URL. Choose Upload and place file to store it privately, or provide a hosted URL below. Images and GLB models are illustrative.</p><label>Asset name<input data-asset-name placeholder="e.g. BSF"></label><small>Give custom images clear names. Copy ChatGPT brief includes your library so imported instructions can reuse the correct asset.</small><label>Type<select data-asset-type><option value="image">Image (PNG / JPEG / WebP)</option><option value="glb">GLB (embedded resources)</option></select></label><label>Durable asset URL<input data-asset-url type="url" placeholder="https://…"></label><label>Credit / rights<input data-asset-credit></label><img data-local-preview hidden alt="Local asset preview"><p data-local-note></p>${button('asset','Place asset')}${button('asset-save','Save asset changes')}${button('asset-new','New asset')}<label>Search library<input data-asset-search type="search"></label><div class="history-controls">${button('library-export','Export asset library')}<label>Import asset library<input data-library-import type="file" accept=".json,application/json"></label></div><div data-asset-list></div></details>
 <details><summary>Historical GeoJSON</summary>
 <details><summary>Find a historical territory</summary>
 <p>Approximate outlines for South Asia and nearby regions, 1450–1600. <a href="${cliopatriaSource}" target="_blank" rel="noopener">Cliopatria v0.2.1 · Seshat Global History Databank</a> · <a href="${cliopatriaLicense}" target="_blank" rel="noopener">CC BY 4.0</a>.</p>
 <label>Year<input data-reference-year type="number" min="1450" max="1600" step="1" value="1526" required></label>
 <label>Polity name<input data-reference-name type="search" placeholder="e.g. Lodi · leave blank for all"></label>
 <div class="history-controls">${button('reference-find','Find outlines')}${button('reference-year-view','Load complete year view')}</div>
 <label>Matching outlines<select data-reference-result disabled aria-label="Matching outlines"></select></label>
 <button type="button" data-edit="reference-use" disabled>Load into GeoJSON form</button>
 <p data-reference-status role="status" aria-live="polite"></p>
 </details>
 <p>Import Polygon, MultiPolygon or LineString geometry after checking the source. If an outline is unavailable, use sourced place markers or an on-screen label such as “Regional context · modern geography”.</p>
 <label>GeoJSON file<input data-geo-file type="file" accept=".json,.geojson"></label><textarea data-geo aria-label="Historical GeoJSON" placeholder="GeoJSON FeatureCollection"></textarea><label>Label<input data-geo-label></label><label>Historical date / period<input data-geo-date></label><label>HTTPS source<input data-geo-source type="url"></label><label>Provenance, precision & uncertainty<textarea data-geo-note></textarea></label><label><input data-reviewed type="checkbox"> I reviewed this geometry against the cited source</label>${button('geo','Import reviewed geography')}</details>
 <details><summary>Terrain / elevation</summary><p>Use a provider's raster DEM TileJSON. Coverage, CORS and usage rights depend on that provider. Terrain represents the supplied elevation dataset, not a historical reconstruction.</p><label>DEM TileJSON URL<input data-dem-url type="url" placeholder="https://…/tiles.json"></label><label>Attribution<input data-dem-credit></label><label>Encoding<select data-dem-encoding><option>mapbox</option><option>terrarium</option></select></label><label>Exaggeration<input data-dem-scale type="number" min="0" max="5" step="0.1" value="1"></label><label><input data-dem-enabled type="checkbox"> Enable terrain</label>${button('terrain','Apply terrain')}</details>
 <details><summary>Historical sources</summary><div data-sources></div></details></aside></div>`;
 const q=s=>root.querySelector(s),host=q('[data-map]');
 try{const key=`invincible.creator.map-resource.${project.id}`,request=JSON.parse(sessionStorage.getItem(key)||'null');if(request){sessionStorage.removeItem(key);if(Number(request.year)>=1450&&Number(request.year)<=1600)q('[data-reference-year]').value=Number(request.year);if(request.polityNames?.length)q('[data-reference-name]').value=request.polityNames.join(', ');q('[data-reference-status]').textContent='AI resource request loaded. Find a named outline, or load the complete year view for review.';}}catch{}
 const guide=document.createElement('div');guide.className='map-shorts-guide';guide.setAttribute('aria-hidden','true');guide.innerHTML='<span>SHORTS SAFE AREA · PREVIEW ONLY</span>';host.append(guide);
 q('[data-export-ratio]').value=project.aspectRatio||'16:9';sizeMapFrame(host,q('[data-export-ratio]').value);
 const status=text=>{if(!disposed)q('[data-editor-status]').textContent=text;};
 const current=()=>spec.visual.layers.find(l=>l.id===selected);
 const anchor=()=>{const t=player?.time||0,rows=sceneTimeline(project),r=rows.find(r=>t>=r.start&&t<r.end)||rows.at(-1);if(!r)throw Error('Add a storyboard scene before placing map content.');return {sceneId:r.sceneId,offset:Math.min(r.end-r.start,Math.max(0,t-r.start)),duration:Math.max(0.1,r.end-t)};};
 const center=()=>player?.camera.center||[80,23];
 async function cornersFor(asset,position){if(!spec.presentation||!player?.isNative)return imageCorners(position);const image=new Image();image.crossOrigin='anonymous';image.src=await resolveMapAsset(asset);await image.decode();return imagePlacementCorners(player.map,position,image,host.clientWidth,host.clientHeight,spec.presentation.assetSize);}
 const requireReady=()=>{if(!player||working)throw Error('Wait for the map to finish loading.');};
 function refresh(){
  const preset=mapStyles.find(s=>s.id===(spec.basemap?.id||'physical'));for(const card of root.querySelectorAll('[data-map-style]'))card.setAttribute('aria-pressed',String(card.dataset.mapStyle===preset.id));
  const modernOverlay=preset.referenceOverlay&&(spec.basemap.labels||spec.basemap.borders);
  q('[data-map-style-note]').textContent=preset.credit+' · '+preset.detail+(preset.modern?' · Modern reference map':modernOverlay?' · Modern reference overlays from OpenFreeMap':'');q('[data-basemap-labels]').checked=!!spec.basemap?.labels;q('[data-basemap-borders]').checked=!!spec.basemap?.borders;
  q('[data-basemap-saturation]').value=spec.basemap?.saturation??0.15;q('[data-basemap-contrast]').value=spec.basemap?.contrast??0.05;for(const control of root.querySelectorAll('[data-basemap-labels],[data-basemap-borders]'))control.disabled=!(preset.modern||preset.referenceOverlay);
  for(const control of root.querySelectorAll('[data-basemap-saturation],[data-basemap-contrast]'))control.disabled=!preset.raster;
  q('[data-projection]').value=spec.projection||'mercator';q('[data-projection-note]').textContent=spec.projection==='globe'?'Globe view · drag to rotate, scroll to zoom. 3D models are retained and shown in Flat map view.':'';q('[data-camera-script]').value=JSON.stringify(spec.camera,null,2);
  q('[data-json]').value=JSON.stringify(spec,null,2);q('[data-seek]').max=durationOf(project);q('.history-scene-track').innerHTML=sceneTimeline(project).map((r,i)=>`<button type="button" data-time-jump="${r.start}">S${i+1}<small>${r.start}–${r.end}s</small></button>`).join('');
  q('[data-layers]').innerHTML=[...spec.visual.layers].reverse().map(l=>`<div class="map-layer ${l.id===selected?'selected':''}"><button type="button" data-layer="${esc(l.id)}" aria-pressed="${l.id===selected}">${esc(l.name)}<small>${['feature','event'].includes(l.kind)?(l.kind==='feature'?'Source-reviewed geometry':'Sourced locator'):'Illustrative · '+l.kind}</small></button><button type="button" data-toggle="${esc(l.id)}" aria-label="${l.visible?'Hide':'Show'} ${esc(l.name)}">${l.visible?'●':'○'}</button></div>`).join('')||'<p>Drag an icon onto the map, or import sourced geography.</p>';
  renderAssets();
  q('[data-keyframes]').innerHTML=spec.camera.map((c,i)=>`<div class="map-keyframe"><button type="button" data-key="${i}">S${project.scenes.findIndex(s=>s.id===c.sceneId)+1} +${c.offset.toFixed(1)}s</button><label>Offset<input type="number" data-key-offset="${i}" value="${c.offset}" min="0" step="0.1"></label><button type="button" data-key-replace="${i}">Use view</button><button type="button" data-key-remove="${i}" aria-label="Delete keyframe ${i+1}">×</button></div>`).join('')||'<p>Pan or adjust the camera, then capture a keyframe at the playhead.</p>';
  q('[data-sources]').innerHTML=[...spec.events,...spec.features.features.map(f=>f.properties)].map(e=>`<p><a href="${esc(e.sourceUrl)}" target="_blank" rel="noopener">${esc(e.label)} · ${esc(e.date)}</a><br>${esc(e.sourceNote)}</p>`).join('')+spec.visual.assets.map(a=>`<p>Illustrative asset: <a href="${esc(a.url||'#')}" target="_blank" rel="noopener">${esc(a.name)}</a><br>${esc(a.credit||'Credit / rights not supplied')}</p>`).join('');
  const t=spec.visual.terrain;if(t){q('[data-dem-url]').value=t.url;q('[data-dem-credit]').value=t.attribution;q('[data-dem-encoding]').value=t.encoding;q('[data-dem-scale]').value=t.exaggeration;q('[data-dem-enabled]').checked=t.enabled;}
  const controls=q('[data-presentation-controls]');if(controls.dataset.preset!==(spec.presentation?.presetId||'')){controls.innerHTML=styleControls(spec);controls.dataset.preset=spec.presentation?.presetId||'';}q('[data-information-controls]').innerHTML=informationControls(spec,project);
  for(const control of root.querySelectorAll('[data-style-key]')){const value=spec.presentation[control.dataset.styleKey];if(control.type==='checkbox')control.checked=value;else control.value=value;}
  inspector();cameraFields();
 }
 function renderAssets(){
  const term=q('[data-asset-search]').value.trim().toLowerCase();
  q('[data-asset-list]').innerHTML=spec.visual.assets.filter(a=>(a.name+' '+a.type+' '+(a.credit||'')).toLowerCase().includes(term)).map(a=>`<div class="map-library-card"><strong>${esc(a.name)}</strong><small>${esc(a.type)} · ${spec.visual.layers.filter(l=>l.assetId===a.id).length} placements</small><button type="button" draggable="true" data-asset-ref="${esc(a.id)}">Place ${esc(a.name)}</button><button type="button" data-asset-edit="${esc(a.id)}">Edit reference</button><button type="button" data-asset-remove="${esc(a.id)}">Remove unused asset</button></div>`).join('')||'<p>No matching assets. Add a custom image or GLB reference above.</p>';
  q('[data-edit=asset-save]').disabled=!editingAsset;
 }
 function cameraFields(){const c=player?.camera||{center:[80,23],zoom:3.2,bearing:0,pitch:0};q('[data-camera-fields]').innerHTML=number('Longitude','cameraLng',c.center[0],-180,180)+number('Latitude','cameraLat',c.center[1],-85,85)+number('Zoom','cameraZoom',c.zoom,0,12)+number('Bearing','cameraBearing',c.bearing,-180,180)+number('Pitch','cameraPitch',c.pitch,0,60);}
 function inspector(){const l=current();if(!l){q('[data-inspector]').innerHTML='';return;}
  const historical=['event','feature'].includes(l.kind);
  q('[data-inspector]').innerHTML=`<div class="map-inspector"><label>Layer name<input data-name value="${esc(l.name)}"></label><div class="history-controls">${button('up','Move up')}${button('down','Move down')}${button('remove','Remove layer')}</div><div class="map-fields">${number('Opacity','opacity',l.opacity,0,1,0.05)}<label>Color<input data-color type="color" value="${l.color}"></label></div>${spec.presentation&&['label','event'].includes(l.kind)?number('Label size','fontSize',l.fontSize??(spec.presentation.presetVersion===2?({primary:spec.presentation.labelSize,secondary:spec.presentation.secondaryLabelSize,regional:spec.presentation.regionalLabelSize,info:spec.presentation.infoLabelSize}[l.role||'primary']):spec.presentation.labelSize),16,240):''}${labelControls(l,spec.presentation)}${spec.presentation&&['label','event'].includes(l.kind)?`<label>Location marker<select data-location-marker>${[['none','No icon'],['dot','Dot'],['city','Fort'],['battle','Crossed swords'],['company','EIC Company seal'],['fort','British fort']].map(([v,t])=>`<option value="${v}" ${(l.markerStyle==='none'?'none':l.markerEmblem==='eic'?'company':l.markerEmblem==='fort'?'fort':l.markerStyle||'dot')===v?'selected':''}>${t}</option>`).join('')}</select></label>`:''}${historical?'<p>Historical source data remains in the JSON and source list.</p>':`<label>Scene<select data-scene>${project.scenes.map((s,i)=>`<option value="${esc(s.id)}" ${s.id===l.sceneId?'selected':''}>Scene ${i+1}</option>`).join('')}</select></label><div class="map-fields">${number('Start offset (s)','offset',l.offset,0,3600)}${number('Visible duration (s)','duration',l.duration,0.1,3600)}${l.position?number('Longitude','lng',l.position[0],-180,180)+number('Latitude','lat',l.position[1],-85,85)+number(l.kind==='glb'?'Scale (metres/unit)':'Scale','scale',l.scale,0.1,100000)+number('Rotation (degrees)','rotation',l.rotation,-180,180)+number('Altitude (metres)','altitude',l.altitude,-1000,100000):''}</div>${l.corners?`<label>Image corners [lng,lat] · TL, TR, BR, BL<textarea data-corners>${esc(JSON.stringify(l.corners))}</textarea></label>`:''}${l.kind==='route'?`<label>Route coordinates [lng,lat]<textarea data-route-coordinates>${esc(JSON.stringify(l.coordinates))}</textarea></label>`:''}<p>Illustrative artwork — does not verify a historical location or route.</p>`}</div>`;
 }
 async function commit(next,{history=true,scenes=null,aspectRatio=undefined,resetHistory=false,selectId=undefined}={}){
  const targetProject=scenes?{...project,scenes}:project;
  const valid=validateMap(next,targetProject);
  const prevSpec=spec,prevScenes=project.scenes,prevHistorical=project.historicalMap,prevAspect=project.aspectRatio,prevSelected=selected,prevUndo=[...undo],prevRedo=[...redo];
  playing=false;working=true;
  try{
   if(scenes)project.scenes=scenes;
   await player?.setSpec(valid);
   if(disposed)return;
   if(resetHistory){undo.length=0;redo.length=0;}
   else if(history){undo.push(structuredClone(prevSpec));if(undo.length>30)undo.shift();redo.length=0;}
   spec=valid;project.historicalMap=structuredClone(spec);
   if(aspectRatio!==undefined)project.aspectRatio=aspectRatio;
   if(selectId!==undefined)selected=selectId;
   onChange();
  }catch(error){
   project.scenes=prevScenes;project.historicalMap=prevHistorical;project.aspectRatio=prevAspect;spec=prevSpec;selected=prevSelected;
   undo.splice(0,undo.length,...prevUndo);redo.splice(0,redo.length,...prevRedo);
   throw error;
  }finally{working=false;}
  if(disposed)return;refresh();status(embeddedScene?'Map updated. Use Save now or Save scene to keep the changes.':'Map changes saved to the current project draft.');
 }
 async function edit(fn,options){requireReady();const next=structuredClone(spec);fn(next);await commit(next,options);}
 async function add(kind,position,assetId){const timing=anchor();const l={id:uid(),kind,name:kind==='icon'?armed:kind==='label'?'New label':kind,classification:'illustrative',visible:true,opacity:1,...(spec.presentation&&['label','icon'].includes(kind)?{inheritTextColor:true}:{}),color:spec.presentation?.textColor||'#d8b873',...timing,position,scale:kind==='glb'?1000:1,rotation:0,altitude:0};if(kind==='icon')l.icon=armed;if(assetId){l.assetId=assetId;l.name=spec.visual.assets.find(a=>a.id===assetId)?.name||kind;}if(kind==='image')l.corners=await cornersFor(spec.visual.assets.find(a=>a.id===assetId),position);await edit(m=>m.visual.layers.push(l),{selectId:l.id});armed='';}
 async function place(position){if(armed==='route'){route.push(position);status(`${route.length} route points · choose Finish route when ready. This route is illustrative.`);}else if(armed==='label')await add('label',position);else if(Object.hasOwn(icons,armed))await add('icon',position);else if(armed.startsWith('asset:')){const a=spec.visual.assets.find(a=>a.id===armed.slice(6));await add(a.type,position,a.id);}}
 const locate=e=>{const r=host.getBoundingClientRect();return surfacePosition(player.map,[e.clientX-r.left,e.clientY-r.top],spec.projection);};
 function begin(e){if(!player?.isNative||working||e.target.closest('.maplibregl-control-container'))return;const rect=host.getBoundingClientRect();const hit=[...spec.visual.layers].reverse().find(l=>{if(!l.visible||!l.position||!locationVisible(player.map,l.position,spec.projection)||(spec.projection==='globe'&&l.kind==='glb'))return false;const p=player.map.project(l.position);return Math.hypot(p.x-(e.clientX-rect.left),p.y-(e.clientY-rect.top))<24;});if(!hit||armed)return;selected=hit.id;const ghost=document.createElement('span');ghost.className='map-drag-ghost';ghost.textContent=hit.name;host.append(ghost);drag={id:hit.id,start:[e.clientX,e.clientY],position:hit.position,ghost};player.pause();playing=false;player.map.dragPan.disable();host.setPointerCapture(e.pointerId);refresh();}
 function move(e){if(drag){try{drag.position=locate(e);}catch(error){status(error.message);return;}const r=host.getBoundingClientRect();drag.ghost.style.left=(e.clientX-r.left)+'px';drag.ghost.style.top=(e.clientY-r.top)+'px';status(`Move to ${drag.position.join(', ')} · release to apply`);}}
 async function end(e){if(!player?.isNative||working)return;try{if(drag){const d=drag;d.ghost.remove();drag=null;player.map.dragPan.enable();if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);if(Math.hypot(e.clientX-d.start[0],e.clientY-d.start[1])>3)await edit(m=>{const i=m.visual.layers.findIndex(l=>l.id===d.id);m.visual.layers[i]=moveLayer(m.visual.layers[i],d.position);});}else if(armed)await place(locate(e));}catch(error){status(error.message);}}
 host.addEventListener('pointerdown',begin,true);host.addEventListener('pointermove',move);host.addEventListener('pointerup',end);
 const cancelDrag=()=>{drag?.ghost.remove();drag=null;player?.map.dragPan?.enable();};host.addEventListener('pointercancel',cancelDrag);
 host.ondragover=e=>e.preventDefault();host.ondrop=async e=>{e.preventDefault();try{requireReady();if(!player.isNative)throw Error('Use placement at camera center in the 2D fallback.');const position=locate(e),tool=e.dataTransfer.getData('application/x-invincible-map');if(tool){armed=tool;await place(position);return;}const file=e.dataTransfer.files[0];if(!file)return;if(file.size>25*1024*1024)throw Error('Use assets under 25 MB for local preview.');if(!/\.(png|jpg|jpeg|webp|glb)$/i.test(file.name))throw Error('Drop PNG, JPEG, WebP or GLB. Use Import for JSON.');pendingFile=file;pendingUploadId=uid();editingAsset='';renderAssets();pendingPosition=position;q('[data-assets]').open=true;q('[data-asset-name]').value=file.name;q('[data-asset-type]').value=/\.glb$/i.test(file.name)?'glb':'image';if(localPreview)URL.revokeObjectURL(localPreview);localPreview=null;q('[data-local-preview]').hidden=true;if(q('[data-asset-type]').value==='image'){localPreview=URL.createObjectURL(file);q('[data-local-preview]').src=localPreview;q('[data-local-preview]').hidden=false;}q('[data-local-note]').textContent=`${file.name} · position ${position.join(', ')}. Choose Upload and place file, or add a hosted URL.`;status('Drop position captured. Choose Upload and place file, or supply a hosted URL.');}catch(error){status(error.message);}};
 root.ondragstart=e=>{const el=e.target.closest('[data-tool],[data-asset-ref]');if(el)e.dataTransfer.setData('application/x-invincible-map',el.dataset.tool||'asset:'+el.dataset.assetRef);};
 root.onclick=async e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.mapPanel){
   q('.map-editor-'+b.dataset.mapPanel).scrollIntoView({block:'nearest',inline:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   return;
  }
  try{
  if(b.dataset.mapExport==='cancel'){await handleMapExport(root,player,'cancel');return;}
  if(b.dataset.edit==='open-instructions'||b.dataset.edit==='open-library'){const panel=q(b.dataset.edit==='open-instructions'?'.map-instructions':'.map-library');panel.open=true;panel.scrollIntoView({block:'nearest'});return;}
  if(b.dataset.edit==='advanced'){onAdvanced();return;}
  if(b.dataset.edit==='animation-brief'){await navigator.clipboard.writeText(invincibleMotionDirection+"\n\n"+animationBrief(spec.visual.assets));status('ChatGPT brief copied. Add your narration and desired timing before sending it.');return;}
  requireReady();
  if(b.dataset.mapExport){working=true;try{await handleMapExport(root,player,b.dataset.mapExport);}finally{working=false;}return;}
  if(b.dataset.infoRemove){await edit(m=>m.visual.overlays=m.visual.overlays.filter(o=>o.id!==b.dataset.infoRemove));return;}
  if(b.dataset.edit==='presentation-apply'){const id=q('[data-presentation-preset]').value;if(!id)throw Error('Choose a preset first.');await commit(applyPresentationPreset(spec,id));return;}
  if(b.dataset.edit==='info-number'||b.dataset.edit==='info-caption'){const type=b.dataset.edit==='info-number'?'number':'caption';await edit(m=>{m.visual.overlays??=[];m.visual.overlays.push({id:uid(),type,visible:true,...anchor(),...(type==='number'?{heading:'YEAR',startValue:2026,endValue:2026}:{text:'Key idea',highlight:'idea'})});if(type==='caption')m.presentation.captionsEnabled=true;});return;}
  if(b.dataset.mapStyle){const preset=mapStyles.find(s=>s.id===b.dataset.mapStyle);await edit(m=>{m.basemap={id:preset.id,labels:false,borders:false,saturation:0.15,contrast:0.05};if(preset.id==='terrain'||preset.id==='satellite')m.visual.terrain=defaultTerrain();else if(m.visual.terrain)m.visual.terrain.enabled=false;});return;}
  if(b.dataset.edit==='animation-check'){
   q('[data-animation-reviewed]').checked=false;
   const bindScenes=!!q('[data-animation-bind-scenes]')?.checked;
   const plan=readAnimation(q('[data-animation-plan]').value),checked=compileAnimation(project,plan,{geometryReviewed:true,bindScenes}),geometry=plan.layers.filter(l=>['boundary','highlight'].includes(l.type));
   q('[data-animation-summary]').replaceChildren();const summary=document.createElement('p');
   const sceneLabel=checked.summary.boundScenes?`bound onto ${checked.summary.boundScenes} existing scene(s)`:`${checked.summary.scenes} scene(s)`;
   summary.textContent=`${checked.summary.title} · ${checked.summary.duration}s · ${sceneLabel} · ${checked.summary.layers} layers · ${checked.summary.aspectRatio}. `+(checked.summary.stylePreserved?'The existing project map style is retained.':'The instruction map style will be used.');q('[data-animation-summary]').append(summary);
   for(const l of geometry){const item=document.createElement('p'),link=document.createElement('a');link.href=l.source.url;link.target='_blank';link.rel='noopener';link.textContent=l.name||l.id;item.append(link,document.createTextNode(' · '+l.source.date+' · '+l.source.note));q('[data-animation-summary]').append(item);}
   q('[data-edit=animation-add]').disabled=false;status(geometry.length?'Instructions checked. Review the linked geography and tick the review box before adding.':'Instructions checked. Add the animation, then preview with Play.');return;
  }
  if(b.dataset.edit==='animation-add'){
   const bindScenes=!!q('[data-animation-bind-scenes]')?.checked;
   const compiled=compileAnimation(project,q('[data-animation-plan]').value,{geometryReviewed:q('[data-animation-reviewed]').checked,bindScenes});
   await commit(compiled.project.historicalMap,{history:false,resetHistory:true,scenes:compiled.project.scenes,aspectRatio:compiled.project.aspectRatio});
   q('[data-export-ratio]').value=project.aspectRatio||'16:9';sizeMapFrame(host,q('[data-export-ratio]').value);player.seek(compiled.summary.start);q('[data-edit=animation-add]').disabled=true;status(bindScenes?'Animation bound to existing scenes. Press Play to preview, then Render silent MP4.':'Animation appended. Press Play to preview, then Render silent MP4.');return;
  }
  if(b.dataset.tool){armed=b.dataset.tool;if(!player.isNative)await add('icon',center());else status('Click the map to place '+armed+', or drag it from the toolbar.');return;}
  if(b.dataset.assetEdit){const a=spec.visual.assets.find(a=>a.id===b.dataset.assetEdit);editingAsset=a.id;q('[data-asset-name]').value=a.name;q('[data-asset-type]').value=a.type;q('[data-asset-url]').value=a.url||'';q('[data-asset-credit]').value=a.credit||'';renderAssets();status('Edit this reference, then Save asset changes. All its placements will use the updated URL.');return;}
  if(b.dataset.assetRemove){if(spec.visual.layers.some(l=>l.assetId===b.dataset.assetRemove))throw Error('Remove this asset’s placements before removing its library reference.');await edit(m=>m.visual.assets=m.visual.assets.filter(a=>a.id!==b.dataset.assetRemove));if(editingAsset===b.dataset.assetRemove)editingAsset='';renderAssets();return;}
  if(b.dataset.assetRef){armed='asset:'+b.dataset.assetRef;if(!player.isNative){const a=spec.visual.assets.find(a=>a.id===b.dataset.assetRef);await add(a.type,center(),a.id);}else status('Click the map to place the asset.');return;}
  if(b.dataset.layer){selected=b.dataset.layer;refresh();return;}
  if(b.dataset.toggle){await edit(m=>{const l=m.visual.layers.find(l=>l.id===b.dataset.toggle);l.visible=!l.visible;});return;}
  if(b.dataset.timeJump!==undefined){player.pause();playing=false;player.seek(Number(b.dataset.timeJump));cameraFields();return;}
  if(b.dataset.key!==undefined){const c=spec.camera[Number(b.dataset.key)],row=sceneTimeline(project).find(r=>r.sceneId===c.sceneId);player.seek(row.start+c.offset);cameraFields();return;}
  if(b.dataset.keyRemove!==undefined){await edit(m=>m.camera.splice(Number(b.dataset.keyRemove),1));return;}
  if(b.dataset.keyReplace!==undefined){const view=player.camera;await edit(m=>Object.assign(m.camera[Number(b.dataset.keyReplace)],view));return;}
  const action=b.dataset.edit;
  if(action==='reference-find'){
   const yearField=q('[data-reference-year]');
   if(!yearField.checkValidity())throw Error('Enter a whole year from 1450 to 1600.');
   const year=Number(yearField.value),nameQuery=q('[data-reference-name]').value.trim().toLowerCase(),names=nameQuery.split(',').map(value=>value.trim()).filter(Boolean);
   const result=q('[data-reference-result]'),message=q('[data-reference-status]'),use=q('[data-edit=reference-use]');
   b.disabled=true;result.disabled=true;use.disabled=true;
   message.textContent='Loading reference outlines…';
   try{
    if(!referenceCatalog){
     const response=await fetch(cliopatriaFile);
     if(!response.ok)throw Error('Reference outlines could not be loaded. Try again.');
     referenceCatalog=await response.json();
    }
    if(disposed)return;
    if(Number(yearField.value)!==year||q('[data-reference-name]').value.trim().toLowerCase()!==nameQuery){
     message.textContent='Search again for the updated year or name.';
     return;
    }
    referenceYear=year;
    referenceMatches=referenceCatalog.records.filter(row=>row.start<=year&&year<=row.end&&(!names.length||names.some(name=>row.name.toLowerCase().includes(name))));
    result.replaceChildren(...referenceMatches.map((row,index)=>new Option(row.name+' · '+row.start+'–'+row.end,String(index))));
    result.disabled=use.disabled=!referenceMatches.length;
    message.textContent=referenceMatches.length?`${referenceMatches.length} approximate outline(s) for ${year}.`:'No matching outline. Try another spelling or use sourced GeoJSON or place markers.';
   }catch(error){
    if(!disposed)message.textContent=error.message;
   }finally{
    if(!disposed)b.disabled=false;
   }
   return;
  }
  if(action==='reference-year-view'){
   const yearField=q('[data-reference-year]');if(!yearField.checkValidity())throw Error('Enter a whole year from 1450 to 1600.');const year=Number(yearField.value),message=q('[data-reference-status]');b.disabled=true;message.textContent='Building the dated territory review pack…';
   try{
    if(!referenceCatalog){const response=await fetch(cliopatriaFile);if(!response.ok)throw Error('Reference outlines could not be loaded. Try again.');referenceCatalog=await response.json();}
    const rows=referenceCatalog.records.filter(row=>row.start<=year&&year<=row.end).slice(0,100);if(!rows.length)throw Error(`No territory outlines are available for ${year}.`);
    const colors=['#d8b873','#65b7e6','#8bbf8a','#e77a62','#9b8ac4','#d69a62','#6fb3a8','#c9829d'];
    q('[data-geo]').value=JSON.stringify({type:'FeatureCollection',features:rows.map((row,index)=>({type:'Feature',properties:{label:`${row.name} · Approximate extent`,sourceRange:`${row.start}–${row.end} CE`,color:colors[index%colors.length]},geometry:row.geometry}))});
    q('[data-geo-label]').value='';q('[data-geo-date]').value=`${year} CE · individual source frames retained in the GeoJSON`;q('[data-geo-source]').value=cliopatriaSource;q('[data-geo-note]').value=`Cliopatria v0.2.1, Seshat Global History Databank, CC BY 4.0 (${cliopatriaLicense}). Approximate extents simplified by Invincible; overlaps and frame-year transitions require review.`;q('[data-reviewed]').checked=false;message.textContent=`${rows.length} active territory outlines loaded together. Inspect the geography, remove irrelevant features if needed, then tick the review box and import.`;
   }finally{b.disabled=false;}
   return;
  }
  if(action==='reference-use'){
   const row=referenceMatches[Number(q('[data-reference-result]').value)];
   if(!row)throw Error('Find and select an outline first.');
   q('[data-geo]').value=JSON.stringify(row.geometry);
   q('[data-geo-label]').value=row.name+' · Approximate extent';
   q('[data-geo-date]').value=`${referenceYear} CE (source range ${row.start}–${row.end} CE)`;
   q('[data-geo-source]').value=cliopatriaSource;
   q('[data-geo-note]').value=`Cliopatria v0.2.1, Seshat Global History Databank, CC BY 4.0 (${cliopatriaLicense}). Approximate extent; geometry simplified by Invincible. The dataset's year ranges may include transitions within a year.`;
   q('[data-reviewed]').checked=false;
   q('[data-reference-status]').textContent='Outline loaded for review. Add an “Approximate extent” label in the scene if you use this overlay.';
   return;
  }
  if(action==='play'){if(!playing){playing=true;try{await player.play();}catch(err){playing=false;throw err;}}return;}if(action==='pause'){player.pause();playing=false;return;}
  if(action==='label'){armed='label';if(!player.isNative)await add('label',center());else status('Click to place a label.');return;}
  if(action==='route'){if(!player.isNative)throw Error('Drawing routes requires WebGL2. Import route coordinates in JSON for 2D preview.');armed='route';route=[];status('Click route points, then Finish route. Drawn routes are illustrative.');return;}
  if(action==='cancel'){armed='';route=[];status('Placement canceled.');return;}
  if(action==='finish'){if(route.length<2)throw Error('Place at least two route points.');const l={id:uid(),kind:'route',name:'Illustrative route',classification:'illustrative',visible:true,opacity:1,color:spec.presentation?.accentColor||'#d8b873',...anchor(),coordinates:route,...(spec.presentation?.presetVersion===2?{lineWidth:spec.presentation.routeWidth,inheritRouteColor:true,inheritRouteWidth:true,arrowhead:false,revealDuration:Math.min(spec.presentation.routeSeconds,anchor().duration),fadeIn:Math.min(spec.presentation.fadeSeconds,anchor().duration/2),fadeOut:Math.min(spec.presentation.fadeSeconds,anchor().duration/2)}:{})};await edit(m=>m.visual.layers.push(l),{selectId:l.id});armed='';route=[];return;}
  if(action==='camera-script'){const frames=JSON.parse(q('[data-camera-script]').value);await edit(m=>m.camera=frames);return;}
  if(action==='fly-in'||action==='orbit'){if(!player.isNative&&action==='fly-in')throw Error('Globe view requires WebGL2.');const timing=anchor();await commit(cameraPreset(project,spec,timing.sceneId,player.camera,action));player.seek(sceneTimeline(project).find(r=>r.sceneId===timing.sceneId).start);return;}
  if(action==='capture'){const timing=anchor(),view=player.camera;await edit(m=>{m.camera=m.camera.filter(c=>c.sceneId!==timing.sceneId||c.offset!==timing.offset);m.camera.push({sceneId:timing.sceneId,offset:timing.offset,...view});});return;}
  if(action==='undo'||action==='redo'){const from=action==='undo'?undo:redo,to=action==='undo'?redo:undo;if(!from.length)return;const candidate=from.at(-1),prevCopy=structuredClone(spec);await commit(candidate,{history:false});from.pop();to.push(prevCopy);return;}
  if(action==='up'||action==='down'){await edit(m=>{const a=m.visual.layers,i=a.findIndex(l=>l.id===selected),j=i+(action==='up'?1:-1);if(i>=0&&j>=0&&j<a.length)[a[i],a[j]]=[a[j],a[i]];});return;}
  if(action==='remove'){await edit(m=>{const l=m.visual.layers.find(l=>l.id===selected);if(!l)return;if(l.kind==='feature')m.features.features=m.features.features.filter(f=>f.properties.id!==l.ref);if(l.kind==='event')m.events=m.events.filter(e=>e.id!==l.ref);m.visual.layers=m.visual.layers.filter(l=>l.id!==selected);});return;}
  if(action==='export'){jsonDownload(validateMap(spec,project),'historical-map.json');return;}
  if(action==='scene-export'){const sid=anchor().sceneId,start=sceneTimeline(project).find(r=>r.sceneId===sid).start;jsonDownload(scenePackage(project,validateMap(spec,project),sid,mapFrame(project,spec,start).camera),'creator-map-scene.json');status('Reusable scene exported. Import it in any Creator project to append a fresh copy.');return;}
  if(action==='apply'){await commit(visualMap(validateMap(JSON.parse(q('[data-json]').value),project)));return;}
  if(action==='shared-library'){
  const [{createMediaClient},{auth,authReady}]=await Promise.all([import('./media-library.js?v=2026112201'),import('../shared/firebase-client.js')]);await authReady;const items=await createMediaClient(auth.currentUser?.uid).list();if(disposed)return;sharedMedia=items.filter(a=>['image','glb'].includes(a.kind));q('[data-shared-media]').innerHTML=sharedMedia.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.name)+'</option>').join('');status(sharedMedia.length+' shared artwork assets available.');return;
 }
 if(action==='shared-place'){
  const info=sharedMedia.find(a=>a.id===q('[data-shared-media]').value);if(!info)throw Error('Browse the shared library and choose artwork first.');const {mapAssetFromMedia}=await import('./media-library.js?v=2026112201'),asset=mapAssetFromMedia(info),position=center(),timing=anchor();const next=structuredClone(spec);if(!next.visual.assets.some(a=>a.id===asset.id))next.visual.assets.push(asset);const l={id:uid(),kind:asset.type,name:asset.name,assetId:asset.id,classification:'illustrative',visible:true,opacity:1,color:'#d8b873',...timing,position,scale:asset.type==='glb'?1000:1,rotation:0,altitude:0};if(asset.type==='image')l.corners=await cornersFor(asset,position);next.visual.layers.push(l);await commit(next,{selectId:l.id});return;
 }
 if(action==='upload'){
   if(!pendingFile)throw Error('Choose a file or drop one onto the map first.');
   if(!project.id)throw Error('Save and open this project before uploading custom assets.');
   const sourceProject=project,position=pendingPosition||center(),timing=anchor(),assetName=q('[data-asset-name]').value.trim();working=true;status('Uploading custom asset…');
   try{const asset=await uploadMapAsset(project.id,pendingFile,pendingUploadId,q('[data-asset-credit]').value,assetName);if(disposed||getProject()!==sourceProject)return;
    if(assetName)asset.name=assetName;
    const next=structuredClone(spec);if(!next.visual.assets.some(a=>a.id===asset.id))next.visual.assets.push(asset);
    const l={id:uid(),kind:asset.type,name:asset.name,assetId:asset.id,classification:'illustrative',visible:true,opacity:1,color:'#d8b873',...timing,position,scale:asset.type==='glb'?1000:1,rotation:0,altitude:0};if(asset.type==='image')l.corners=await cornersFor(asset,position);next.visual.layers.push(l);
    await commit(next,{selectId:l.id});pendingFile=null;pendingUploadId='';pendingPosition=null;q('[data-upload-file]').value='';status('Custom asset uploaded and placed. Its private reference is saved in this project draft.');
   }finally{working=false;}return;
  }
  if(action==='library-export'){jsonDownload(assetLibrary(spec),'creator-map-assets.json');return;}
  if(action==='asset-new'){editingAsset='';pendingPosition=null;pendingFile=null;pendingUploadId='';for(const key of ['name','url','credit'])q('[data-asset-'+key+']').value='';renderAssets();status('Add a new custom asset reference.');return;}
  if(action==='asset-save'){if(!editingAsset)throw Error('Choose an asset using Edit reference.');await edit(m=>{const a=m.visual.assets.find(a=>a.id===editingAsset);if(!a)throw Error('Asset no longer exists.');a.name=q('[data-asset-name]').value;if(q('[data-asset-url]').value){a.url=q('[data-asset-url]').value;delete a.storagePath;delete a.storageProjectId;delete a.cloudAssetId;}a.credit=q('[data-asset-credit]').value;if(a.type!==q('[data-asset-type]').value)throw Error('Create a new reference to change the asset type.');});return;}
  if(action==='asset'){const type=q('[data-asset-type]').value,a={id:uid(),name:q('[data-asset-name]').value,type,url:q('[data-asset-url]').value,credit:q('[data-asset-credit]').value},position=pendingPosition||center(),l={id:uid(),kind:type,name:a.name,assetId:a.id,classification:'illustrative',visible:true,opacity:1,color:'#d8b873',...anchor(),position,scale:type==='glb'?1000:1,rotation:0,altitude:0};if(type==='image')l.corners=await cornersFor(a,position);await edit(m=>{m.visual.assets.push(a);m.visual.layers.push(l);},{selectId:l.id});pendingPosition=null;return;}
  if(action==='terrain'){const terrain={enabled:q('[data-dem-enabled]').checked,url:q('[data-dem-url]').value,attribution:q('[data-dem-credit]').value,encoding:q('[data-dem-encoding]').value,exaggeration:Number(q('[data-dem-scale]').value)};await edit(m=>m.visual.terrain=terrain);if(!player.isNative)status('Terrain saved, but this browser supports only 2D preview.');return;}
  if(action==='geo'){if(!q('[data-reviewed]').checked)throw Error('Review the geometry against its source before importing.');const input=JSON.parse(q('[data-geo]').value),features=input.type==='FeatureCollection'?input.features:input.type==='Feature'?[input]:[{type:'Feature',properties:{},geometry:input}],timing=anchor();await edit(m=>{for(const f of features){const copy=structuredClone(f);copy.properties={...copy.properties,id:productionId(),sceneId:timing.sceneId,offset:timing.offset,duration:timing.duration,label:q('[data-geo-label]').value||copy.properties?.label,date:q('[data-geo-date]').value,sourceUrl:q('[data-geo-source]').value,sourceNote:q('[data-geo-note]').value,reviewed:true};m.features.features.push(copy);}m.visual=visualMap(m).visual;});return;}
 }catch(error){status(error.message);}};
 root.oninput=e=>{
  const target=e.target;
  if(target.matches('[data-animation-plan]')){q('[data-edit=animation-add]').disabled=true;q('[data-animation-reviewed]').checked=false;}
  if(target.matches('[data-geo],[data-geo-label],[data-geo-date],[data-geo-source],[data-geo-note]'))q('[data-reviewed]').checked=false;
  if(target.matches('[data-reference-year],[data-reference-name]')){
   q('[data-reference-result]').replaceChildren();
   q('[data-reference-result]').disabled=q('[data-edit=reference-use]').disabled=true;
   q('[data-reference-status]').textContent='';
  }
  if(target.matches('[data-asset-search]'))renderAssets();
  if(target.matches('[data-seek]')){player?.pause();playing=false;player?.seek(Number(target.value));}
 };
 root.onchange=async e=>{const t=e.target;try{
  requireReady();
  if(t.matches('[data-export-ratio]')){player.pause();playing=false;sizeMapFrame(host,t.value);return;}
  if(t.matches('[data-animation-bind-scenes]')){q('[data-edit=animation-add]').disabled=true;q('[data-animation-reviewed]').checked=false;return;}
  if(t.matches('[data-animation-file]')&&t.files[0]){if(t.files[0].size>500000)throw Error('Use an instruction file under 500 KB.');q('[data-animation-plan]').value=await t.files[0].text();q('[data-edit=animation-add]').disabled=true;q('[data-animation-reviewed]').checked=false;status('Instruction file loaded. Choose Check instructions.');return;}
  if(t.matches('[data-basemap-labels],[data-basemap-borders],[data-basemap-saturation],[data-basemap-contrast]')){await edit(m=>{m.basemap={id:m.basemap?.id||'physical',labels:q('[data-basemap-labels]').checked,borders:q('[data-basemap-borders]').checked,saturation:Number(q('[data-basemap-saturation]').value),contrast:Number(q('[data-basemap-contrast]').value)};});return;}
  if(t.matches('[data-projection]')){if(!player.isNative&&t.value==='globe')throw Error('Globe view requires WebGL2.');await edit(m=>m.projection=t.value);return;}
  if(t.matches('[data-upload-file]')&&t.files[0]){pendingFile=t.files[0];pendingUploadId=uid();pendingPosition=null;q('[data-local-note]').textContent=pendingFile.name+' ready to upload at the camera center.';return;}
  if(t.matches('[data-library-import]')&&t.files[0]){if(t.files[0].size>240000)throw Error('Use an asset library under 240 KB.');await commit(importAssetLibrary(spec,JSON.parse(await t.files[0].text())));return;}
  if(t.matches('[data-geo-file]')&&t.files[0]){if(t.files[0].size>240000)throw Error('Simplify GeoJSON to under 240 KB.');q('[data-geo]').value=await t.files[0].text();q('[data-reviewed]').checked=false;return;}
  if(t.matches('[data-import]')&&t.files[0]){if(t.files[0].size>500000)throw Error('Import is limited to 500 KB.');const data=JSON.parse(await t.files[0].text());if(data.format==='invincible-map-scene'){const p=appendScenePackage(project,data);validateMap(p.historicalMap,p);await commit(p.historicalMap,{history:false,resetHistory:true,scenes:p.scenes});q('[data-seek]').max=durationOf(project);status('Scene appended with new IDs. Existing scenes are unchanged.');}else await commit(visualMap(validateMap(data,project)));return;}
  if(t.matches('[data-safe-guide]')){host.classList.toggle('show-shorts-guide',t.checked);return;}
  if(t.dataset.infoKey){await edit(m=>{const o=m.visual.overlays.find(o=>o.id===t.dataset.infoId);o[t.dataset.infoKey]=t.type==='number'?Number(t.value):t.value;});return;}
  if(t.dataset.labelOption){await edit(m=>{m.visual.layers.find(l=>l.id===selected)[t.dataset.labelOption]=t.value;});return;}
  if(t.dataset.styleKey){await edit(m=>{m.presentation[t.dataset.styleKey]=t.type==='checkbox'?t.checked:t.type==='number'?Number(t.value):t.value;});return;}
  if(t.dataset.keyOffset!==undefined){await edit(m=>m.camera[Number(t.dataset.keyOffset)].offset=Number(t.value));return;}
  if(t.dataset.prop?.startsWith('camera')){const fields=Object.fromEntries([...q('[data-camera-fields]').querySelectorAll('[data-prop]')].map(i=>[i.dataset.prop,Number(i.value)])),camera={center:[fields.cameraLng,fields.cameraLat],zoom:fields.cameraZoom,bearing:fields.cameraBearing,pitch:fields.cameraPitch};validateMap({...spec,camera:[{...anchor(),...camera}]},project);player.setCamera(camera);return;}
  if(t.matches('[data-name],[data-color],[data-prop],[data-scene],[data-corners],[data-route-coordinates],[data-location-marker]'))await edit(m=>{const l=m.visual.layers.find(l=>l.id===selected);if(!l)return;if(t.matches('[data-location-marker]')){l.markerStyle=['company','fort'].includes(t.value)?'city':t.value;if(['company','fort'].includes(t.value))l.markerEmblem=t.value==='company'?'eic':'fort';else delete l.markerEmblem;}else if(t.matches('[data-name]'))l.name=t.value;else if(t.matches('[data-color]')){l.color=t.value;l.inheritTextColor=false;l.inheritRouteColor=false;}else if(t.matches('[data-scene]'))l.sceneId=t.value;else if(t.matches('[data-corners]'))l.corners=JSON.parse(t.value);else if(t.matches('[data-route-coordinates]'))l.coordinates=JSON.parse(t.value);else if(['lng','lat'].includes(t.dataset.prop)){const position=[...l.position];position[t.dataset.prop==='lng'?0:1]=Number(t.value);Object.assign(l,moveLayer(l,position));}else l[t.dataset.prop]=Number(t.value);});
 }catch(error){status(error.message);}};
 refresh();working=true;
 try{validateMap(spec,project);createHistoryPlayer(host,project,spec,{onTime:t=>{if(disposed)return;q('[data-time]').textContent=t.toFixed(1)+'s';q('[data-seek]').value=t;if(t>=durationOf(project))playing=false;},onError:status}).then(async p=>{if(disposed){p.destroy();return;}player=p;try{await p.loaded;if(disposed)return;working=false;if(initialized)onChange();p.seek(initialTime);refresh();status(p.isNative?'Drag artwork, pan the map, or import reviewed geography.':'2D fallback: icons and labels can be placed at camera center. Images, models, terrain and direct dragging require WebGL2.');}catch(error){working=false;status(error.message);}}).catch(error=>{working=false;status(error.message);});}catch(error){working=false;status(error.message);}
 return {get busy(){return working;},destroy(){disposed=true;player?.destroy();if(localPreview)URL.revokeObjectURL(localPreview);root.onclick=root.oninput=root.onchange=root.ondragstart=null;host.ondrop=host.ondragover=null;host.removeEventListener('pointerdown',begin,true);host.removeEventListener('pointermove',move);host.removeEventListener('pointerup',end);host.removeEventListener('pointercancel',cancelDrag);root.classList.remove('visual-map-editor');}};
}
