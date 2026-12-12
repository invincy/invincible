import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chapters,chapterState,chapterWatchState,chapterRecordings} from '../learn/geography/course.js';
import {PRESSURE_BELTS,nearestPressureBelt,seasonalState,jetState,SURFACE_WIND_FAMILIES} from '../learn/geography/atmosphere-model.js';
import {lessonTimeline} from '../learn/geography/model.js';

test('ideal pressure belts alternate and mirror across the equator',()=>{
 assert.deepEqual(PRESSURE_BELTS.map(b=>b.kind),['high','low','high','low','high','low','high']);
 for(const latitude of [0,30,60,90])assert.equal(nearestPressureBelt(latitude).kind,nearestPressureBelt(-latitude).kind);
 assert.equal(nearestPressureBelt(30).name,'Subtropical high');
 assert.deepEqual(SURFACE_WIND_FAMILIES.map(w=>w.zonal),['westward','eastward','westward']);
});
test('seasonal regional anchors differ from solar latitude and never become a universal ITCZ',()=>{
 assert.equal(seasonalState(1).itczLatitude,-5);assert.equal(seasonalState(7).itczLatitude,20);
 assert.equal(seasonalState(6).solarLatitude,23.44);assert.equal(seasonalState(12).solarLatitude,-23.44);
 assert.notEqual(seasonalState(7).itczLatitude,seasonalState(7).solarLatitude);
 for(let month=1;month<=12;month++){const s=seasonalState(month);assert.ok(s.itczLatitude>=-5&&s.itczLatitude<=20);}
});
test('low-level Somali jet is separated from both opposite upper-air jets',()=>{
 assert.deepEqual(jetState(0).heightKm,[1,1.5]);assert.equal(jetState(0).upper,undefined);
 assert.equal(jetState(1,1).direction,'eastward');assert.ok(jetState(1,7).latitude>jetState(1,1).latitude);
 assert.equal(jetState(2).direction,'westward');assert.equal(jetState(2).upper,true);
});
test('Watch states follow measured concept boundaries and replay deterministically',async()=>{
 for(const chapter of chapters.slice(1)){
  const recordings=await chapterRecordings(chapter),timeline=lessonTimeline(recordings);
  for(const [phase,beat] of timeline.beats.entries()){
   const at=beat.startSeconds+.01,state=chapterWatchState(chapter,timeline,at);
   assert.equal(state.phase,phase,chapter.id);assert.ok(state.cue);if(chapter.id==='variability')assert.equal(state.toggle,phase===1,'Watch hands the narrated ocean comparison to Explore');
   chapterWatchState(chapter,timeline,timeline.duration-.01);
   assert.deepEqual(chapterWatchState(chapter,timeline,at),state);
  }
 }
});
test('all eight chapters have original scripts and verified final-speed released audio',async()=>{
 let count=0,total=0;
 for(const chapter of chapters){const folder=chapter.id==='coast'?'':chapter.id+'/';
  const narration=JSON.parse(readFileSync(new URL('../learn/geography/'+folder+'narration.json',import.meta.url)));
  const rows=await chapterRecordings(chapter);assert.deepEqual(rows.map(r=>r.id),narration.beats.map(r=>r.id));assert.equal(narration.finalSpeed,1.2);assert.equal(narration.playbackRate,1);
  for(const row of rows){const b=readFileSync(new URL('../learn/geography/'+folder+'audio/'+row.file,import.meta.url));assert.equal(b.length,row.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),row.sha256);assert.ok(row.durationSeconds>1);count++;total+=row.durationSeconds;}
 }
 assert.equal(count,31);assert.ok(total>400&&total<900);
});
test('Explore exposes causal parameters without an independent animation pipeline',()=>{
 const c=chapters.find(c=>c.id==='coriolis');assert.equal(chapterState(c,{value:0,toggle:true}).parcel.f,0);assert.equal(chapterState(c,{value:30,toggle:false}).rotating,false);
 const s=chapters.find(c=>c.id==='seasons');assert.equal(chapterState(s,{value:1}).month,1);assert.equal(chapterState(s,{value:7}).month,7);
 const r=chapters.find(c=>c.id==='rain');assert.equal(chapterState(r,{value:2}).phase,2);
});
