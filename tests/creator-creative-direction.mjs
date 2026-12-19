import test from 'node:test';
import assert from 'node:assert/strict';
import {newStudioVideo} from '../creator/video-studio/composition.js';
import {applySceneTemplate} from '../creator/video-studio/scene-templates.js';
import {directionBrief,subjectOf,saveLook,importLook,frameURL} from '../creator/video-studio/creative-direction.js';
import {studioBrief} from '../creator/video-studio/handoff.js';
import {existsSync} from 'node:fs';
const headline={templateId:'headline',values:{headline:'First light',source:'Studio'}};
for(const [title,subject,theme] of [
 ['Mysore','history','history-archive-gold'],['Tejas','engineering','science-signal-blueprint'],
 ['Monsoon','geography','geography-field-atlas'],['LIC anniversary','finance','finance-ledger-green'],
 ['NGO campaign','campaign','geography-field-atlas'],['Skin colour','science','science-signal-blueprint']
])test(title+' matches a real contact sheet and template',()=>{
 const m={...newStudioVideo(),title};
 assert.equal(subjectOf(m),subject);
 assert.ok(existsSync(new URL(frameURL(subject))));
 assert.match(studioBrief(m),/frames\.jpg/);
 assert.equal(applySceneTemplate(m,headline).scenes[0].visualStylePresetId,theme);
});
test('Scene theme transfers without media, scene text or timing and cannot overwrite another style',()=>{
 const m=applySceneTemplate(newStudioVideo(),headline),before=structuredClone(m);
 const saved=saveLook(m,m.scenes[0],'Amber','Hold the title','#ffaa22');
 assert.deepEqual(m,before);
 const text=JSON.stringify(saved.visualStylePresets[0]);
 assert.ok(!text.includes('First light'));
 const other=importLook(newStudioVideo(),text),id=other.visualStylePresets[0].id;
 assert.notEqual(id,saved.visualStylePresets[0].id);
 assert.throws(()=>importLook(other,text));
 assert.throws(()=>importLook(other,'{"name":"unsafe","url":"bad"}'));
 const result=applySceneTemplate(other,{...headline,themeId:id});
 assert.equal(result.scenes[0].overlays[0].styleOverrides.palette.accent,'#ffaa22');
 assert.equal(result.scenes[0].overlays[1].fontFamily,'serif');
 assert.match(studioBrief(result),/Hold the title/);
 assert.equal(applySceneTemplate(result,{...headline,selectedId:result.scenes[0].id}).scenes[1].visualStylePresetId,id);
});
test('Local asset plans distinguish a flat cutout, depth planes and geometry',()=>{
 for(const [format,re] of [['png',/alpha/],['depth',/overscan/],['model',/GLB/]]){
  assert.match(directionBrief(newStudioVideo(),{format,subject:'engineering',object:'wing'}),re);
 }
});
