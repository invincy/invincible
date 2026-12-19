import {MAX_MODEL_BYTES} from './three-scene.js';
import {drawCanvasBackground,drawCanvasLayer} from './canvas.js?v=2026111813';
import {ensureDocumentaryFonts} from '../map-fonts.js';
import {compileAnimation} from '../map-animation-import.js?v=2026120607';
import {createHistoryPlayer} from '../history-player.js?v=2026120607';
import {layerFrame,visualFrameAt,referencedMapAssets} from './model.js?v=2026120607';
import {resolveMapAsset} from '../map-assets-client.js?v=2026112201';
import {drawBattlefield} from './battlefield.js?v=2026111014';
import {parallaxTransform,projectLayer} from './parallax.js';
import {fitMedia} from './composition.js?v=2026120607';
import {applyStyleToMapProject,drawStyleFrame,resolveSceneStyle,styledLayerFrame} from './style-presets.js?v=2026111813';
import {drawWeatherEffect,orderOverlays,resolveOverlayLayout} from './weather-effects.js';
import {abortable} from '../abortable.js?v=2026121203';
export function mapDraft(animation,geometryReviewed,mapAssets=[]){
 return compileAnimation({scenes:[],historicalMap:{version:1,theme:'night',events:[],features:{type:'FeatureCollection',features:[]},camera:[],visual:{version:1,assets:referencedMapAssets(mapAssets,animation),layers:[]}}},animation,{geometryReviewed}).project;
}
export async function createStudioRenderer(canvas,manifest,timeline,brand,{getFile,mapAssets=[],signal,allowShortClipsInPreview=false}={}){
 // Compose offscreen so async map/video work never exposes a cleared preview frame.
 const frameCanvas=document.createElement('canvas');frameCanvas.width=canvas.width;frameCanvas.height=canvas.height;
 const frameCtx=frameCanvas.getContext('2d',{alpha:false}),presentCtx=canvas.getContext('2d',{alpha:false}),images=new Map(),maps=new Map(),videos=new Map();let ctx=frameCtx,disposed=false,stage=null;
 const ownedUrls=[],hosts=[],missingAssets=new Map(),shortClips=new Map();
 const releaseStage=()=>{stage?.renderer.destroy();stage=null;};
 const destroy=()=>{if(disposed)return;disposed=true;releaseStage();for(const {player} of maps.values())player.destroy();for(const v of videos.values())v.input.dispose();for(const h of hosts)h.remove();for(const url of ownedUrls)URL.revokeObjectURL(url);};
 try{
  await ensureDocumentaryFonts();await document.fonts.ready;
  const required=new Set([brand.logoAssetId,...timeline.scenes.flatMap(scene=>[...scene.overlays.filter(layer=>layer.type==='image').map(layer=>layer.assetId),...(scene.engineData.backgroundAssetId?[scene.engineData.backgroundAssetId]:[]),...(['image','video'].includes(scene.engineType)?[scene.engineData.assetId]:[]),...(scene.engineData.formations||[]).map(f=>f.assetId)])]);
  const videoIds=new Set(timeline.scenes.filter(s=>s.engineType==='video').map(s=>s.engineData.assetId));
  for(const asset of manifest.assets.filter(asset=>required.has(asset.id))){
   signal?.throwIfAborted();let url=asset.url;
   try{
   if(asset.fileId){const file=await getFile(asset.fileId);if(!file)throw Error(`Upload missing image again: ${asset.name}`);url=URL.createObjectURL(file);ownedUrls.push(url);}
   if(asset.libraryId){const ref=mapAssets.find(a=>a.id===asset.libraryId);if(!ref)throw Error('Missing image in existing map library: '+asset.libraryId);url=await resolveMapAsset(ref);}
   if(videoIds.has(asset.id)){
    const {Input,BlobSource,UrlSource,ALL_FORMATS,CanvasSink}=await import('../vendor/studio-video.mjs');
    const input=new Input({source:asset.fileId?new BlobSource(await getFile(asset.fileId)):new UrlSource(url),formats:ALL_FORMATS});videos.set(asset.id,{input});const track=await input.getPrimaryVideoTrack();if(!track||!await track.canDecode())throw Error('Cannot decode clip: '+asset.name);const duration=await track.computeDuration();
    for(const scene of timeline.scenes){
     if(scene.engineType!=='video'||scene.engineData.assetId!==asset.id)continue;
     const requiredEnd=scene.engineData.trimStart+scene.durationSeconds;
     if(requiredEnd<=duration+1e-6)continue;
     const message=`Video trim exceeds original clip: ${asset.name}. ${scene.name||scene.id} needs footage through ${requiredEnd.toFixed(3)}s, but the clip ends at ${duration.toFixed(3)}s.`;
     if(!allowShortClipsInPreview)throw Error(message);
     shortClips.set(scene.id,{name:asset.name,duration,message});
    }
    videos.set(asset.id,{input,sink:new CanvasSink(track,{poolSize:2})});continue;
   }
   const image=new Image();image.crossOrigin='anonymous';image.src=url;
   await image.decode().catch(()=>{throw Error(`Cannot load image ${asset.name}. Check its URL and CORS permissions.`);});images.set(asset.id,image);
   }catch(error){
    signal?.throwIfAborted();
    if(error.name==='AbortError'||videoIds.has(asset.id))throw error;
    missingAssets.set(asset.id,{id:asset.id,name:asset.name,reason:error.message});
   }
  }
  // Maps are opened on demand below: a long film must not allocate one WebGL context per shot.
  // Probe the canvas after images load: fail before encoding if a remote source taints it.
  for(const image of images.values())ctx.drawImage(image,0,0,1,1);ctx.getImageData(0,0,1,1);ctx.clearRect(0,0,canvas.width,canvas.height);
 }catch(e){destroy();throw e;}
 const width=canvas.width,height=canvas.height;
 async function mapFor(scene,frameSignal){
  if(maps.has(scene.id))return maps.get(scene.id);
  for(const {player,host} of maps.values()){player.destroy();host.remove();}maps.clear();
  const sourceProject=scene.engineData.project||manifest.mapSources?.find(s=>s.id===scene.engineData.sourceId)?.project;
  const sourceDraft=sourceProject?structuredClone(sourceProject):mapDraft(scene.engineData.animation,scene.engineData.geometryReviewed===true,mapAssets),draft=applyStyleToMapProject(sourceDraft,resolveSceneStyle(manifest,scene),width>height),host=document.createElement('div');
  host.className='vs-map-host';Object.assign(host.style,{position:'fixed',left:'-20000px',top:'0',width:width+'px',height:height+'px',pointerEvents:'none'});document.body.append(host);hosts.push(host);
  const errors=[];let player;
  try{player=await createHistoryPlayer(host,draft,draft.historicalMap,{onError:e=>errors.push(e)});frameSignal?.throwIfAborted();if(disposed)throw new DOMException('Renderer closed','AbortError');const entry={player,host,errors};maps.set(scene.id,entry);await abortable(player.loaded,frameSignal);frameSignal?.throwIfAborted();if(disposed)throw new DOMException('Renderer closed','AbortError');player.map.setPixelRatio?.(1);player.map.resize();await abortable(player.setSpec(draft.historicalMap),frameSignal);return entry;}catch(e){player?.destroy();host.remove();maps.delete(scene.id);throw e;}
 }
 async function threeFor(scene, frameSignal){
  if(stage?.id===scene.id)return stage.renderer;
  releaseStage();
  const {createStudioThree}=await import('../vendor/map-model.mjs?v=2026111207');
  const activeSignal=frameSignal??signal;
  const renderer=await createStudioThree(scene.engineData,width,height,async id=>{
   const asset=manifest.assets.find(item=>item.id===id),file=await getFile(asset.fileId);
   if(!file)throw Error('Missing GLB: '+asset.name+'. Add it from the shared media library.');
   if(file.size>MAX_MODEL_BYTES)throw Error('Use GLB files up to 8 MB.');
   return file.arrayBuffer();
  },activeSignal);
  if(disposed||activeSignal?.aborted){
   renderer.destroy();
   activeSignal?.throwIfAborted();
   throw new DOMException('Renderer closed','AbortError');
  }
  stage={id:scene.id,renderer};
  return renderer;
 }
 function graphics(scene,time){for(const raw of orderOverlays(scene.overlays)){
  const layer=resolveOverlayLayout(raw);
  if(time<(layer.startSeconds??0)||time>=(layer.endSeconds??scene.durationSeconds))continue;
  const style=resolveSceneStyle(manifest,scene,layer),pose=styledLayerFrame(layer,layerFrame(layer,time),time,style);
  const transform=parallaxTransform(scene.engineType==='graphic'?scene.engineData.parallax:null,layer.depth,time,scene.durationSeconds);
  const projected=projectLayer(pose,transform),missing=missingAssets.get(layer.assetId);
  if(layer.type==='effect'){
   drawWeatherEffect(ctx,projected,time,scene.durationSeconds);
  }else if(layer.type==='image'&&missing){
   ctx.save();
   ctx.translate(projected.x*width,projected.y*height);
   ctx.rotate(projected.rotation*Math.PI/180);
   ctx.scale(projected.scale,projected.scale);
   ctx.globalAlpha*=projected.opacity;
   placeholder(missing,-(projected.width??.8)*width/2,-(projected.height??.3)*height/2,(projected.width??.8)*width,(projected.height??.3)*height);
   ctx.restore();
  }else drawCanvasLayer(ctx,projected,brand,images,style,time,scene.engineData.backgroundStyle==='image',layer.styleRole==='ornament'?scene.overlays.find(l=>l.styleRole==='number'):null);
 }}
 function placeholder(asset,x,y,w,h,label=`Missing: ${asset.name} (${asset.id})`){
  ctx.save();
  ctx.fillStyle='#142238';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#f4c970';ctx.lineWidth=3;ctx.setLineDash([12,8]);
  ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 24px system-ui';
  ctx.fillStyle='#ffffff';ctx.fillText(`[${label}]`,x+w/2,y+h/2,Math.max(1,w-16));
  ctx.restore();
 }
 function background(data){
  const missing=missingAssets.get(data.backgroundAssetId);
  if(missing&&data.backgroundStyle==='image')placeholder(missing,0,0,width,height);
  else drawCanvasBackground(ctx,data,images);
 }
 const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 function financial(scene,time){
  const d=scene.engineData,points=d.points.filter(p=>p.timeSeconds<=time),maxYear=Math.max(1,...points.map(p=>p.year)),maxValue=Math.max(1,...d.points.map(p=>(p.addition||0)+(p.income||0)+(p.booster||0)+(p.maturity||0)));
  ctx.textAlign='center';ctx.fillStyle=brand.foreground;ctx.font=`600 52px ${brand.font}`;ctx.fillText(d.title,width*.5,height*.15,width*.88);
  const x=year=>width*(.1+.8*year/maxYear),y=n=>height*(.63-.32*n/maxValue);
  ctx.strokeStyle=brand.accent;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(width*.1,height*.64);ctx.lineTo(width*.9,height*.64);ctx.stroke();
  ctx.beginPath();points.forEach((p,i)=>{const a=x(p.year),b=y((p.addition||0)+(p.income||0)+(p.booster||0)+(p.maturity||0));if(i)ctx.lineTo(a,b);else ctx.moveTo(a,b);});ctx.stroke();
  for(const p of points){ctx.beginPath();ctx.arc(x(p.year),y((p.addition||0)+(p.income||0)+(p.booster||0)+(p.maturity||0)),9,0,2*Math.PI);ctx.fillStyle=brand.accent;ctx.fill();ctx.font=`28px ${brand.font}`;ctx.fillText('Y'+p.year,x(p.year),height*.69);}
  const p=points.at(-1);if(p){ctx.fillStyle=brand.foreground;ctx.font=`600 42px ${brand.font}`;ctx.fillText(p.label,width*.5,height*.77,width*.9);ctx.font=`32px ${brand.font}`;const rows=['premium','addition','income','booster','maturity'].filter(k=>p[k]!==undefined);rows.forEach((k,i)=>ctx.fillText(k+' · '+money(p[k]),width*.5,height*.80+i*height*.03,width*.88));}
  ctx.fillStyle=brand.foreground;ctx.font=`20px ${brand.font}`;ctx.fillText('Illustration: '+d.source,width*.5,height*.97,width*.94);
 }
 async function renderFrame(time,{exporting=false,allowPlaceholders=false,signal:frameSignal}={}){
  if(disposed)throw new DOMException('Renderer closed','AbortError');frameSignal?.throwIfAborted();
  // Export writes straight to the encoder canvas; only interactive preview needs a staging copy.
  ctx=exporting?presentCtx:frameCtx;
  if(exporting&&!allowPlaceholders&&missingAssets.size)throw Error('Missing visual assets: '+[...missingAssets.values()].map(a=>a.name).join(', '));
  ctx.globalAlpha=1;ctx.fillStyle=brand.background;ctx.fillRect(0,0,width,height);const frame=visualFrameAt(timeline,time),scene=frame?.scene;if(scene?.engineType!=='three')releaseStage();if(!scene){if(!exporting)presentCtx.drawImage(frameCanvas,0,0);return;}
  const local=frame.local,transition=scene.transition?.type==='fade'?scene.transition.durationSeconds:0,sceneStyle=resolveSceneStyle(manifest,scene);
  ctx.save();try{
   if(transition)ctx.globalAlpha=Math.max(0,Math.min(1,local/transition,(scene.durationSeconds-local)/transition));
   if(sceneStyle){ctx.fillStyle=sceneStyle.tokens.palette.background;ctx.fillRect(0,0,width,height);}if(scene.engineData.background){ctx.fillStyle=scene.engineData.background;ctx.fillRect(0,0,width,height);}
   if(scene.engineType==='map'){
    background(scene.engineData);
    const {player,host,errors}=await mapFor(scene,frameSignal);if(exporting&&(!player.isNative||errors.length))throw Error(errors[0]||'Map export needs WebGL2.');
    player.seek(local+(scene.engineData.sourceStart||0));if(player.isNative)await player.settleFrame(frameSignal);
    if(exporting&&errors.length)throw Error(errors[0]);ctx.drawImage(player.map.getCanvas(),0,0,width,height);
    const overlay=host.querySelector('.history-overlay');if(overlay)ctx.drawImage(overlay,0,0,width,height);
   }else if(scene.engineType==='graphic')background(scene.engineData);
   else if(scene.engineType==='three'){
    const three=await threeFor(scene,frameSignal);ctx.drawImage(three.frame(local,scene.durationSeconds),0,0,width,height);
   }else if(scene.engineType==='lic')financial(scene,local);
   else if(scene.engineType==='battlefield'){
    drawBattlefield(ctx,{...scene.engineData,formations:scene.engineData.formations.filter(row=>!missingAssets.has(row.assetId))},local,images);
    const missing=scene.engineData.formations.find(row=>missingAssets.has(row.assetId));
    if(missing)placeholder(missingAssets.get(missing.assetId),width*.1,height*.8,width*.8,height*.08);
   }
   else if(scene.engineType==='image'){
    const asset=missingAssets.get(scene.engineData.assetId);
    if(asset)placeholder(asset,0,0,width,height);
    else fitMedia(ctx,images.get(scene.engineData.assetId),scene.engineData.fit);
   }
   else if(scene.engineType==='video'){
    const sourceTime=scene.engineData.trimStart+local,shortClip=shortClips.get(scene.id);
    if(shortClip&&sourceTime>=shortClip.duration){
     placeholder(shortClip,0,0,width,height,'Clip ended: '+shortClip.name);
    }else{
     frameSignal?.throwIfAborted();
     const video=videos.get(scene.engineData.assetId),abort=()=>video.input.dispose();
     frameSignal?.addEventListener('abort',abort,{once:true});
     try{
      const frame=await video.sink.getCanvas(sourceTime);
      frameSignal?.throwIfAborted();
      if(!frame)throw Error('No video frame at requested source time.');
      fitMedia(ctx,frame.canvas,scene.engineData.fit);
     }catch(error){
      frameSignal?.throwIfAborted();
      throw error;
     }finally{
      frameSignal?.removeEventListener('abort',abort);
     }
    }
   }
   drawStyleFrame(ctx,sceneStyle);
   graphics(scene,local);
   if(brand.logoAssetId){const image=images.get(brand.logoAssetId);const size=width*.12;if(image){const scale=Math.min(size/image.width,size/image.height);ctx.drawImage(image,width*.84,height*.04,image.width*scale,image.height*scale);}else if(missingAssets.has(brand.logoAssetId))placeholder(missingAssets.get(brand.logoAssetId),width*.84,height*.04,size,size);}
  }finally{ctx.restore();}
  frameSignal?.throwIfAborted();if(!disposed&&!exporting)presentCtx.drawImage(frameCanvas,0,0);
 }
 let frameQueue=Promise.resolve();
 function draw(time,options){const task=frameQueue.then(()=>renderFrame(time,options));frameQueue=task.catch(()=>{});return task;}
 return {draw,destroy,missingAssets:[...missingAssets.values()],shortClipWarnings:[...shortClips.values()].map(clip=>clip.message)};
}
