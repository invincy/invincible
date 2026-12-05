import test from 'node:test';
import assert from 'node:assert/strict';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';
import {reserveFrame,reserveVariant,buildAnchors,optionFrame} from '../lic/jeevan-utsav/choice-motion.mjs';
import {pacedAudio} from '../lic/jeevan-utsav/audio/direct-v7.mjs';

const frame=(model,key,local=0,lang='hi')=>{
 const timing=pacedAudio[lang].variants[reserveVariant(model)],cue=timing.cues.find(c=>c.key===key);
 return reserveFrame(model,cue.start+local,timing.cues);
};

test('one withdrawal is shown at its recorded cue, with no future annual cycling',()=>{
 for(const lang of ['hi','gu']){
  const model=choiceScenario({bsa:1000000,draw:100000}),row=model.drawRows[0];
  assert.equal(frame(model,'interest',1,lang).balance,row.available);
  const before=frame(model,'withdraw',.1,lang),moving=frame(model,'withdraw',1.2,lang),arrived=frame(model,'withdraw',2.1,lang);
  assert.equal(before.balance,row.available);assert.equal(before.withdrawal,0);
  assert.equal(moving.balance,row.available);assert.ok(moving.waterBalance<row.available&&moving.waterBalance>row.remaining);
  assert.ok(moving.transfer>0&&moving.transfer<1);assert.equal(moving.outflow,100000);
  assert.equal(arrived.balance,row.remaining);assert.equal(arrived.withdrawal,100000);assert.equal(arrived.transfer,1);
  const timing=pacedAudio[lang].variants[reserveVariant(model)];
  for(let t=0;t<timing.duration;t+=.031)assert.ok(reserveFrame(model,t,timing.cues).row.year<=model.firstDraw);
  assert.equal(reserveFrame(model,timing.duration,timing.cues).balance,row.remaining);
 }
});

test('build phase stays at whole ledger balances and uses at most three patient anchors',()=>{
 for(const build of [1,2,3,8,15]){
  const model=choiceScenario({build}),timing=pacedAudio.hi.variants[reserveVariant(model)],cue=timing.cues[0];
  assert.ok(buildAnchors(model).length<=3);assert.equal(buildAnchors(model).at(-1),build-1);
  for(let t=0;t<cue.duration;t+=.017){
   const v=reserveFrame(model,t,timing.cues);assert.ok([0,...model.buildRows.map(r=>r.remaining)].includes(v.balance));assert.equal(v.withdrawal,0);
  }
  assert.equal(reserveFrame(model,cue.duration-.01,timing.cues).balance,model.builtReserve);
 }
});

test('zero-build, no-draw and capped custom settings use only applicable speech and actual amounts',()=>{
 assert.equal(reserveVariant(choiceScenario({build:0})),'credit-withdraw-hold');
 assert.equal(reserveVariant(choiceScenario({draw:0})),'build-credit-interest-hold');
 assert.equal(reserveVariant(choiceScenario({build:0,draw:0})),'credit-hold');
 const capped=choiceScenario({build:0,draw:200000}),v=frame(capped,'withdraw',2.2);
 assert.equal(v.withdrawal,37500);assert.equal(v.balance,12500);
 const once=choiceScenario({strategy:'reserve',lump:100000});assert.equal(frame(once,'hold',.1).withdrawal,100000);
});

test('Regular, Flexi and 5.5% reveals follow measured speech segments in both languages',()=>{
 for(const lang of ['hi','gu']){
  const cues=pacedAudio[lang].options.cues;
  assert.equal(optionFrame(cues[0].start+.5,cues).deposit,0);
  assert.equal(optionFrame(cues[1].start+.5,cues).deposit,1);
  assert.equal(optionFrame(cues[1].start+.5,cues).interest,0);
  assert.equal(optionFrame(cues[2].start+.5,cues).deposit,2);
  assert.equal(optionFrame(cues[2].start+.5,cues).interest,1);
  assert.equal(optionFrame(cues[2].start,cues).flexi,1);
 }
});

test('every paced recording has contiguous sample-derived speech cues and explicit reading holds',()=>{
 for(const lang of ['hi','gu'])for(const timing of [pacedAudio[lang].options,...Object.values(pacedAudio[lang].variants)]){
  let end=0;
  for(const cue of timing.cues){assert.ok(Math.abs(cue.start-end)<1e-7);assert.ok(cue.duration>cue.speechDuration);assert.ok(cue.speechDuration>0);end+=cue.duration;}
  assert.ok(Math.abs(end-timing.decodedDuration)<1e-7);assert.ok(Math.abs(timing.duration-end)<.06);
 }
});
