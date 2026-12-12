import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {recordings as published} from '../learn/geography/coriolis/recordings.js';
import {parcelAt,coriolisParameter,coriolisState,coriolisWatchState,trajectory,INITIAL_SPEED,FLIGHT_SECONDS} from '../learn/geography/coriolis/model.js';
import {lessonTimeline} from '../learn/geography/model.js';

test('rotation off follows the exact straight launch path at every latitude and heading', () => {
 for (const latitude of [-60,-30,0,30,60]) for (const heading of [0,90,180,270]) {
  const p = parcelAt({latitude,heading,rotating:false,seconds:FLIGHT_SECONDS});
  const a = heading*Math.PI/180;
  assert.ok(Math.abs(p.x - INITIAL_SPEED*FLIGHT_SECONDS*Math.sin(a)) < 1e-8);
  assert.ok(Math.abs(p.y - INITIAL_SPEED*FLIGHT_SECONDS*Math.cos(a)) < 1e-8);
  assert.equal(p.f,0); assert.equal(Math.hypot(p.ax,p.ay),0);
 }
});
test('Coriolis acceleration is always travel-right in the north and travel-left in the south', () => {
 for (const latitude of [-60,-30,30,60]) for (const heading of [0,45,90,135,180,225,270,315]) for (const seconds of [0,1000,5000,10800]) {
  const p = parcelAt({latitude,heading,seconds});
  const cross = p.u*p.ay - p.v*p.ax;
  assert.equal(Math.sign(cross),-Math.sign(latitude));
  assert.ok(Math.abs(p.u*p.ax + p.v*p.ay) < 1e-12,'Acceleration is perpendicular to motion');
 }
});
test('southbound northern motion bends screen-left while still turning travel-right', () => {
 const north = parcelAt({latitude:30,heading:0,seconds:10800});
 const south = parcelAt({latitude:30,heading:180,seconds:10800});
 assert.ok(north.x > 0); assert.ok(south.x < 0);
 assert.ok(south.u < 0 && south.v < 0);
 assert.equal(coriolisState({latitude:30,heading:180,progress:1}).turn,'Right of travel');
});
test('changing hemispheres mirrors a northbound trajectory and the equator has no horizontal term', () => {
 const n = parcelAt({latitude:30,seconds:10800}),s = parcelAt({latitude:-30,seconds:10800}),e = parcelAt({latitude:0,seconds:10800});
 assert.ok(Math.abs(n.x+s.x)<1e-8); assert.ok(Math.abs(n.y-s.y)<1e-8);
 assert.equal(e.x,0); assert.equal(e.y,INITIAL_SPEED*FLIGHT_SECONDS);
 assert.equal(coriolisState({latitude:0}).turn,'No horizontal deflection');
 assert.ok(Math.abs(coriolisParameter(60)) > Math.abs(coriolisParameter(30)));
});
test('analytic motion conserves speed, handles zero velocity and stays stable near the equator', () => {
 for (const latitude of [-60,-10,0,10,60]) for (let seconds=0;seconds<=10800;seconds+=200) {
  assert.ok(Math.abs(parcelAt({latitude,heading:47,seconds}).speed - INITIAL_SPEED)<1e-12);
 }
 const stationary = parcelAt({latitude:30,speed:0,seconds:10800});
 assert.equal(Math.hypot(stationary.x,stationary.y,stationary.ax,stationary.ay),0);
 const near = parcelAt({latitude:1e-7,seconds:10800}); assert.ok(Number.isFinite(near.x)); assert.ok(Math.abs(near.y-216000)<.01);
});
test('trajectory endpoint and absolute-time seeking are deterministic', () => {
 const state = coriolisState({latitude:-40,heading:90,progress:.7});
 const points = trajectory(state); assert.deepEqual(points.at(-1),state.parcel);
 assert.equal(points.length,65);
 const recordings = ['straight','north','heading','southern','equator','explore'].map(id => ({id,durationSeconds:12}));
 const timeline = lessonTimeline(recordings),before = coriolisWatchState(timeline,29);
 coriolisWatchState(timeline,60); assert.deepEqual(coriolisWatchState(timeline,29),before);
 assert.equal(before.heading,180); assert.equal(before.latitude,30);
 assert.equal(coriolisWatchState(timeline,40).latitude,-30);
 assert.equal(coriolisWatchState(timeline,50).latitude,0);
});
test('six final Coriolis recordings retain their measured identities and one-time speed', () => {
 const narration=JSON.parse(readFileSync(new URL('../learn/geography/coriolis/narration.json',import.meta.url)));
 assert.deepEqual(published.map(r=>r.id),narration.beats.map(r=>r.id));assert.equal(published.length,6);
 assert.equal(narration.finalSpeed,1.2);assert.equal(narration.playbackRate,1);
 for(const recording of published){const bytes=readFileSync(new URL('../learn/geography/coriolis/audio/'+recording.file,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),recording.sha256);assert.ok(recording.durationSeconds>1&&recording.durationSeconds<60);}
});
