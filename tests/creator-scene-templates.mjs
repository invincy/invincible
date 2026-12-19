import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENE_TEMPLATES,TEMPLATE_THEMES,applySceneTemplate} from '../creator/video-studio/scene-templates.js';
import {newStudioVideo} from '../creator/video-studio/composition.js';
import {layerFrame,validateManifest} from '../creator/video-studio/model.js';
const values={headline:'A meaningful headline',source:'Reviewed report, 2026',figure:'250',meaning:'People receiving support',action:'Find out how to help',cause:'Land heats quickly',effect:'Warm air rises',question:'Why does air rise?',answer:'Warm air becomes less dense'};
const base=()=>({...newStudioVideo(),scenes:[{id:'existing',name:'Existing',startSeconds:2,durationSeconds:3,engineType:'graphic',engineData:{},overlays:[]}],audioClips:[{id:'voice',fileId:'audio',name:'Narration',role:'voiceover',startSeconds:0,durationSeconds:13,trimStart:0,gain:1,fadeIn:0,fadeOut:0}]});
for(const aspectRatio of ['9:16','16:9'])for(const {id:themeId} of TEMPLATE_THEMES)for(const t of SCENE_TEMPLATES.filter(t=>!t.media&&!t.photo&&!t.study))test(`${aspectRatio} ${themeId} ${t.id} preserves prior scenes/audio and renders native motion`,()=>{
 const m={...base(),aspectRatio},result=applySceneTemplate(m,{templateId:t.id,themeId,values});
 assert.deepEqual(result.scenes[0],m.scenes[0]);assert.deepEqual(result.audioClips,m.audioClips);
 assert.equal(m.scenes.length,1);const s=result.scenes.at(-1);assert.equal(s.startSeconds,5);
 assert.ok(s.overlays.every(l=>l.keyframes.length===2&&layerFrame(l,l.startSeconds).opacity===0&&layerFrame(l,l.keyframes.at(-1).timeSeconds).opacity===1));
 assert.deepEqual(validateManifest(result),result);
});
test('media caption preserves clip timing, trim, assets, previous overlays and audio',()=>{
 const m=base();m.assets=[{id:'photo',fileId:'photo-file',name:'Photo'}];m.scenes[0]={...m.scenes[0],engineType:'video',engineData:{assetId:'photo',fit:'cover',trimStart:1},overlays:[{id:'existing-layer',type:'text',text:'Original'}]};
 const r=applySceneTemplate(m,{templateId:'media-label',selectedId:'existing',themeId:'campaign',values});
 assert.equal(r.scenes.length,1);assert.deepEqual(r.scenes[0].engineData,m.scenes[0].engineData);assert.equal(r.scenes[0].startSeconds,2);assert.equal(r.scenes[0].durationSeconds,3);assert.deepEqual(r.scenes[0].overlays[0],m.scenes[0].overlays[0]);assert.deepEqual(r.assets,m.assets);assert.deepEqual(r.audioClips,m.audioClips);assert.equal(r.scenes[0].overlays.length,3);
});
test('missing content, invalid durations and wrong media fail without altering original',()=>{
 const m=base(),snapshot=structuredClone(m);
 assert.throws(()=>applySceneTemplate(m,{templateId:'headline',values:{headline:'Text'}}),/Source/);
 assert.throws(()=>applySceneTemplate(m,{templateId:'impact',values,duration:0}),/2–60/);
 assert.throws(()=>applySceneTemplate(m,{templateId:'media-label',selectedId:'existing',values}),/photo or video/);assert.deepEqual(m,snapshot);
});

test('framed photo reuses existing real asset without replacing the source',()=>{
 const m=base();m.assets=[{id:'photo',fileId:'photo-file',name:'Photo'}];m.scenes[0]={...m.scenes[0],engineType:'image',engineData:{assetId:'photo',fit:'cover'}};
 for(const aspectRatio of ['9:16','16:9']){
  const original={...m,aspectRatio};
  const r=applySceneTemplate(original,{templateId:'photo-feature',selectedId:'existing',values});
  assert.deepEqual(r.assets,original.assets);assert.deepEqual(r.scenes[0],original.scenes[0]);
  assert.equal(r.scenes[1].overlays[0].assetId,'photo');
  assert.equal(r.scenes[1].overlays[0].styleOverrides.image.kind,'framed');
 }
});

test('auto selects by purpose and reuses only the chosen image as a cover',()=>{
 const m=base();
 m.assets=[{id:'photo',fileId:'file',name:'Landscape'}];
 m.scenes[0]={...m.scenes[0],engineType:'image',engineData:{assetId:'photo',fit:'cover'}};
 for(const [templateId,id] of [['headline','history-archive-gold'],['concept','science-signal-blueprint'],['action','geography-field-atlas']]){
  const opts={values,templateId,selectedId:'existing'};
  const s=applySceneTemplate(m,opts).scenes.at(-1);
  assert.equal(s.visualStylePresetId,id);
  assert.equal(s.engineData.backgroundAssetId,'photo');
  assert.equal(s.overlays[0].styleRole,'ornament');
  assert.equal(applySceneTemplate(m,{...opts,useCover:false}).scenes.at(-1).engineData.backgroundAssetId,undefined);
 }
 assert.equal(m.scenes.length,1);
});

for(const aspectRatio of ['9:16','16:9'])for(const recipe of SCENE_TEMPLATES.filter(t=>t.study)){
 test(recipe.id+' '+aspectRatio+' has editable, repeatable motion and shares bundled media',()=>{
  const original={...base(),aspectRatio};
  const opts={templateId:recipe.id,duration:7};
  const m=applySceneTemplate(original,opts),scene=m.scenes.at(-1);
  assert.deepEqual(m.scenes[0],original.scenes[0]);
  assert.deepEqual(m.audioClips,original.audioClips);
  assert.equal(m.assets.length,2);
  assert.deepEqual(applySceneTemplate(m,opts).assets,m.assets);
  assert.equal(scene.startSeconds,5);
  assert.deepEqual(validateManifest(m),m);
  const images=scene.overlays.filter(l=>l.type==='image');
  assert.equal(images.length,2);
  if(recipe.id==='orbit-model'){
   const [velocity,gravity]=scene.overlays.filter(l=>l.type==='arrow').map(l=>layerFrame(l,4));
   assert.ok(Math.abs(gravity.rotation-velocity.rotation-90)<.001);
   const pos=layerFrame(images[1],3.5);
   const distance=Math.hypot((pos.x-images[0].x)*(aspectRatio==='9:16'?1080:1920),(pos.y-images[0].y)*(aspectRatio==='9:16'?1920:1080));
   assert.ok(Math.abs(distance-(aspectRatio==='9:16'?352:370))<.01);
  }else{
   assert.equal(layerFrame(images[1],6).opacity,1);
   assert.equal(layerFrame(images[0],6).opacity,aspectRatio==='9:16'?0:1);
  }
 });
}
