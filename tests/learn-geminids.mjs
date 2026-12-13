import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {scenes,guide,orbit,phaethon,cross,earthAt,crossingProgress,beatIndex} from '../learn/geography/geminids/model.js';
import {recordings} from '../learn/geography/geminids/recordings.js';
import {lessonTimeline} from '../learn/geography/model.js';
test('orbits cross on the December cue and Sun is at the ellipse focus',()=>{
 assert.ok(Math.abs(Math.hypot(cross.x,cross.y)-orbit.earthRadius)<1e-9);
 const earth=earthAt(crossingProgress);
 assert.ok(Math.hypot(earth.x-cross.x,earth.y-cross.y)<1e-9);
 assert.ok(Math.abs(Math.hypot(...Object.values(phaethon(0)))-orbit.a*(1-orbit.e))<1e-9);
 assert.ok(Math.abs(Math.hypot(...Object.values(phaethon(Math.PI)))-orbit.a*(1+orbit.e))<1e-9);
});
test('all lessons use separate original measured audio without double speed',()=>{
 assert.deepEqual(recordings.map(r=>r.id),scenes.map(s=>s.id));
 for(const r of recordings){
  const file=readFileSync(new URL('../learn/geography/geminids/audio/'+r.file,import.meta.url));
  assert.equal(createHash('sha256').update(file).digest('hex'),r.sha256);
  assert.equal(file.length,r.bytes);assert.equal(r.playbackRate,1);assert.equal(r.finalSpeed,1.2);assert.ok(r.durationSeconds>0);
 }
 const timeline=lessonTimeline(recordings);
 for(let i=0;i<scenes.length;i++)assert.equal(beatIndex(timeline,timeline.beats[i].startSeconds),i);
 assert.ok(timeline.duration>60&&timeline.duration<120);
});
test('year-specific facts are isolated to viewing guide',()=>{
 assert.equal(guide.peakIST,'14 Dec · 7:30 PM');
 for(const r of recordings.slice(0,-1))assert.ok(!/2026|तेरह से पंद्रह|साढ़े सात बजे/.test(r.text));
 assert.ok(guide.sources.some(x=>x.includes('imo.net')));
});

test('short cut preserves all eight scene IDs and reuses the one shared heat recording',()=>{
 const rows=JSON.parse(readFileSync(new URL('../learn/geography/geminids/short-recordings.json',import.meta.url)));
 assert.deepEqual(rows.map(r=>r.id),scenes.map(s=>s.id));
 assert.equal(rows.filter(r=>r.shared).length,1);
 assert.equal(rows.find(r=>r.shared).id,'heat');
 for(const r of rows){const bytes=readFileSync(new URL('../learn/geography/geminids/'+(r.shared?'audio/':'short-audio/')+r.file,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256);}
 assert.equal(rows.find(r=>r.id==='heat').sha256,recordings.find(r=>r.id==='heat').sha256);
});

import {comparisonState,viewingState,sceneCue} from '../learn/geography/geminids/motion-cues.js';
test('comet appears before Phaethon, and guide travel reveals dark skies after time cue',()=>{
 for(const short of [false,true]){const early=comparisonState(short,.10),late=comparisonState(short,.58);assert.equal(early.cometAlpha,1);assert.equal(early.rockAlpha,0);assert.equal(late.cometAlpha,0);assert.ok(late.rockAlpha>0.9);const c=viewingState(short,.10),d=viewingState(short,.90);assert.equal(c.dark,0);assert.ok(d.dark>.93);assert.ok(c.city>d.city);assert.ok(sceneCue('orbit',short,.5).earthIn>0);}
});
