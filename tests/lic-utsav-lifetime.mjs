import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';
import {summaryVariant,summaryFrame} from '../lic/jeevan-utsav/summary-motion.mjs';
import {lifetimeAudio,summaryAudio,optionsAudio} from '../lic/jeevan-utsav/audio/lifetime-v8.mjs';

test('the lifetime handoff preserves dated actual totals in every Flexi scenario',()=>{
 for(const lang of ['hi','gu'])for(const profile of [{},{build:0},{draw:0},{build:0,draw:0},{build:0,draw:200000},{strategy:'reserve'}]){
  const model=choiceScenario(profile),timing=summaryAudio[lang].variants[summaryVariant(model)];
  const lifetime=timing.cues.at(-1);
  assert.equal(lifetime.key,'lifetime');
  const before=summaryFrame(model,lifetime.start-.01,timing.cues);
  assert.equal(before.active,'remain');
  for(const seconds of [lifetime.start,lifetime.start+1,timing.duration]){
   const frame=summaryFrame(model,seconds,timing.cues);
   assert.equal(frame.active,'lifetime');assert.equal(frame.payment,null);
   assert.equal(frame.values.remain,model.reserve);
   if(model.totalWithdrawn)assert.equal(frame.values.take,model.totalWithdrawn);
   if(model.buildRows.length)assert.equal(frame.values.build,model.builtReserve);
  }
  assert.equal(summaryFrame(model,0,timing.cues).active,timing.cues[0].key,'replay can restore earlier financial stages');
 }
});

test('closing variants use contiguous decoded speech joins followed by lifetime narration',()=>{
 for(const lang of ['hi','gu']){
  for(const [variant,timing] of Object.entries(summaryAudio[lang].variants)){
   assert.deepEqual(timing.cues.map(c=>c.key),[...variant.split('-').filter(key=>key!=='build'),'lifetime']);
   let end=0;
   for(const cue of timing.cues){assert.ok(Math.abs(cue.start-end)<1e-7);assert.ok(cue.duration>=cue.speechDuration);end+=cue.duration;}
   assert.ok(Math.abs(end-timing.duration)<1e-7);
  }
  assert.equal(lifetimeAudio[lang].cues[0].key,'lifetime');
  assert.equal(lifetimeAudio[lang].playbackRate,1);
  assert.equal(lifetimeAudio[lang].speedApplied,true);
 }
});

test('all new source and joined MP3s match their retained byte identities',async()=>{
 const raw=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/lifetime-v8-recordings.json',import.meta.url),'utf8'));
 assert.equal(raw.recordings.length,6);
 const records=[...raw.recordings,...['hi','gu'].flatMap(lang=>[optionsAudio[lang],...Object.values(summaryAudio[lang].variants)])];
 for(const clip of records){
  const filename=clip.filename||clip.path.replace(/^audio\//,'');
  const bytes=await readFile(new URL('../lic/jeevan-utsav/audio/'+filename,import.meta.url));
  assert.equal(bytes.length,clip.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),clip.sha256);
 }
});

 test('options compare receive/save once; interest and reserve events belong to the demonstration',()=>{
 for(const lang of ['hi','gu']){
  assert.deepEqual(optionsAudio[lang].cues.map(c=>c.key),['regular','flexi']);
  assert.ok(optionsAudio[lang].duration<9);
  for(const timing of Object.values(summaryAudio[lang].variants))assert.equal(timing.cues.some(c=>c.key==='build'),false);
 }
});
