import assert from 'node:assert/strict';
import {windState} from '../learn/geography/wind-sequence.js';
import {circulationState,lessonTimeline,watchState} from '../learn/geography/model.js';
import {recordings} from '../learn/geography/recordings.js';
const tl=lessonTimeline(recordings);
assert.equal(tl.beats.length,7);
for(const short of [false,true])for(let i=0;i<=100;i++){
 const u=i/100,s=windState('rise',u,short);
 assert.equal(s.surface,0);assert.equal(s.sink,0);assert.equal(s.upper,0);
 if(s.rise>0)assert(s.expand===1);
 assert.equal(windState("sea",u,short).surface,0);
 const a=windState("upper",u,short);assert.equal(a.returnFlow,0);
 if(a.seaLow>0)assert(a.sink===1);
 if(s.lowerL>0)assert(s.out>0);
 const b=windState('breeze',u,short);assert.equal(b.upper,0);assert.equal(b.sink,0);
}
assert.equal(windState('loop',1).sink,1);
for(const beat of tl.beats){const s=watchState(tl,beat.startSeconds+beat.durationSeconds*.95);assert.equal(s.beatId,beat.id);}
const before=circulationState({heating:1,redistribution:0}),after=circulationState({heating:1,redistribution:1});
assert.equal(before.derivedPressure.lower.cool,before.derivedPressure.lower.warm);
assert(after.derivedPressure.lower.cool>after.derivedPressure.lower.warm);
assert(after.derivedPressure.upper.warm>after.derivedPressure.upper.cool);
console.log('Wind chapter state assertions passed',tl.duration);
for(const [actual,expected] of [[after.derivedPressure.lower.warm,1012],[after.derivedPressure.lower.cool,1014],[after.derivedPressure.upper.warm,855],[after.derivedPressure.upper.cool,854]])assert.equal(Math.round(actual),expected);
