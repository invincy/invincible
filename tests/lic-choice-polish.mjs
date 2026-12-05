import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';
import {reserveFrame,reserveVariant,accumulationAnchors} from '../lic/jeevan-utsav/choice-motion.mjs';
import {optionTransferFrame} from '../lic/jeevan-utsav/option-transfer.mjs';
import {optionsAudio} from '../lic/jeevan-utsav/audio/lifetime-v8.mjs';
import {pacedAudio} from '../lic/jeevan-utsav/audio/flow-v9.mjs';

test('option transfers are continuous at the former loop boundary and settle permanently',()=>{
 for(const lang of ['hi','gu'])for(const mode of ['regular','flexi']){
  const cues=optionsAudio[lang].cues,start=cues.find(c=>c.key===mode).start;
  for(const oldBoundary of [1.6,3.2]){
   const a=optionTransferFrame(start+oldBoundary-.001,cues,mode),b=optionTransferFrame(start+oldBoundary+.001,cues,mode);
   a.coins.forEach((v,i)=>{assert.ok(Math.hypot(v.x-b.coins[i].x,v.y-b.coins[i].y)<1);assert.ok(Math.abs(v.opacity-b.coins[i].opacity)<.05);});
  }
  const end=optionTransferFrame(start+2.8,cues,mode),later=optionTransferFrame(start+30,cues,mode);
  assert.deepEqual(end.coins,later.coins);assert.equal(end.charge,1);
  assert.ok(optionTransferFrame(start-.1,cues,mode).coins.every(c=>c.opacity===0));
  if(mode==='flexi')assert.ok(end.coins.every(c=>c.opacity===0),'coins stay inside the wallet');
 }
});

test('Premium 10 stays distinct from one continuous Income-years 13–16 accumulation',()=>{
 for(const lang of ['hi','gu']){
  const model=choiceScenario({ppt:10,bsa:1000000,draw:100000}),timing=pacedAudio[lang].variants[reserveVariant(model)];
  assert.equal(model.plan.ppt,10);assert.equal(model.plan.startYear,13);assert.equal(model.firstDraw,16);
  assert.deepEqual(timing.cues.map(c=>c.key),['accumulate','withdraw','hold']);
  const years=new Set(),cue=timing.cues[0];let lastYear=0;
  for(let t=0;t<cue.duration;t+=.02){
   const v=reserveFrame(model,t,timing.cues);years.add(v.row.year);
   assert.ok(v.row.year>=lastYear);lastYear=v.row.year;assert.equal(v.withdrawal,0);
   assert.equal(v.flow,'accumulating');assert.ok([0,...model.rows.slice(0,4).map(r=>r.available)].includes(v.balance));
  }
  assert.deepEqual([...years],[13,14,15,16]);
  assert.equal(reserveFrame(model,cue.duration-.01,timing.cues).balance,model.drawRows[0].available);
  const take=timing.cues[1],arrived=reserveFrame(model,take.start+2.2,timing.cues);
  assert.equal(arrived.withdrawal,100000);assert.equal(arrived.balance,334226.64);
 }
});

test('custom, capped, zero-build and long-build examples retain their canonical money',()=>{
 for(const profile of [{build:0},{build:0,draw:0},{draw:0},{build:0,draw:200000},{build:15},{strategy:'reserve'}]){
  const model=choiceScenario(profile);
  for(const lang of ['hi','gu']){
   const timing=pacedAudio[lang].variants[reserveVariant(model)];
   assert.equal(timing.cues.filter(c=>c.key==='accumulate').length,1);
   assert.ok(accumulationAnchors(model).length<=4);assert.equal(accumulationAnchors(model).at(-1),model.buildRows.length);
   const end=reserveFrame(model,timing.duration,timing.cues);
   assert.equal(end.balance,model.drawRows[0].remaining);assert.equal(end.withdrawal,model.drawRows[0].withdrawn);
  }
 }
});

test('all new recordings and joined tracks retain their verified bytes and measured cues',async()=>{
 const raw=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/flow-v9-recordings.json',import.meta.url),'utf8'));
 assert.equal(raw.recordings.length,2);
 const joined=['hi','gu'].flatMap(lang=>Object.values(pacedAudio[lang].variants));
 for(const clip of [...raw.recordings,...joined]){
  const bytes=await readFile(new URL('../lic/jeevan-utsav/audio/'+clip.filename,import.meta.url));
  assert.equal(bytes.length,clip.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),clip.sha256);
  if(clip.cues){let end=0;for(const cue of clip.cues){assert.ok(Math.abs(end-cue.start)<1e-7);end+=cue.duration;}assert.ok(Math.abs(end-clip.duration)<1e-7);}
 }
});
