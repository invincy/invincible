import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {recordings as published} from '../learn/geography/recordings.js';
import {circulationState, lessonTimeline, watchState, beatAt} from '../learn/geography/model.js';

test('equal temperatures produce equal horizontal pressure and no circulation', () => {
 const s = circulationState({heating: 0});
 for (const height of [0, .5, 1.5, 3, 10]) {
  const p = s.pressureAt(height); assert.equal(p.cool, p.warm);
 }
 assert.deepEqual(s.airflow, {surface: 0, aloft: 0, rising: 0});
});
test('heating alone changes thickness without inventing a surface low', () => {
 const s = circulationState({heating: 1, redistribution: 0});
 assert.equal(s.derivedPressure.lower.cool, s.derivedPressure.lower.warm);
 assert.ok(s.derivedPressure.upper.warm > s.derivedPressure.upper.cool);
 assert.equal(s.airflow.surface, 0);
});
test('redistribution conserves column mass and establishes opposite horizontal gradients', () => {
 for (const heating of [.1, .5, 1]) {
  const s = circulationState({heating});
  assert.ok(s.derivedPressure.lower.cool > s.derivedPressure.lower.warm);
  assert.ok(s.derivedPressure.upper.warm > s.derivedPressure.upper.cool);
  assert.ok(Math.abs(s.derivedPressure.lower.cool + s.derivedPressure.lower.warm - 2026.5) < 1e-9);
  const neutral = s.pressureAt(1.5); assert.ok(Math.abs(neutral.cool - neutral.warm) < 1e-9);
 }
});
test('pressure decreases with altitude in BOTH columns throughout the heating range', () => {
 for (let heating = 0; heating <= 1; heating += .05) for (const redistribution of [0, .5, 1]) {
  const s = circulationState({heating, redistribution});
  for (let height = 0; height < 10; height += .25) {
   const a = s.pressureAt(height), b = s.pressureAt(height + .25);
   assert.ok(a.cool > b.cool); assert.ok(a.warm > b.warm);
  }
 }
});
test('heating drives stronger surface flow; labels cannot change the physics', () => {
 let last = -1;
 for (let heating = 0; heating <= 1; heating += .05) {
  const a = circulationState({heating}), b = circulationState({heating, showPressureLabels: false});
  assert.ok(a.airflow.surface > last); last = a.airflow.surface;
  assert.deepEqual(a.airflow, b.airflow); assert.deepEqual(a.derivedPressure, b.derivedPressure);
 }
 assert.equal(circulationState({heating: NaN}).heating, 0);
 assert.equal(circulationState({heating: 100}).heating, 1);
});
const recordings = ['equal', 'heating', 'aloft', 'surface', 'loop', 'explore'].map((id, i) => ({id, title: id, url: id + '.mp3', durationSeconds: i + 2}));
test('timeline uses measured clip durations and seeks exactly across clip boundaries', () => {
 const timeline = lessonTimeline(recordings);
 assert.equal(timeline.duration, 27);
 assert.equal(beatAt(timeline, 1.999).id, 'equal');
 assert.equal(beatAt(timeline, 2).id, 'heating');
 assert.equal(timeline.audioClips[2].startSeconds, 5);
 assert.throws(() => lessonTimeline([{id: 'invalid', durationSeconds: NaN}]), /measured/);
 assert.throws(() => lessonTimeline([]), /Measured narration/);
 assert.throws(() => lessonTimeline([recordings[0], recordings[0]]), /unique/);
});
test('all six released recordings match their saved identities, scripts and one-time final speed', () => {
 const script = JSON.parse(readFileSync(new URL('../learn/geography/narration.json', import.meta.url)));
 assert.deepEqual(published.map(item => item.id), script.beats.map(item => item.id));
 assert.equal(script.finalSpeed, 1.2); assert.equal(script.playbackRate, 1);
 for (const recording of published) {
  const bytes = readFileSync(new URL('../learn/geography/audio/' + recording.file, import.meta.url));
  assert.ok(recording.durationSeconds > 1 && recording.durationSeconds < 60);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), recording.sha256, recording.id);
 }
});
test('backward seek restores identical model state without integrating wall-clock time', () => {
 const timeline = lessonTimeline(recordings), before = watchState(timeline, 3);
 watchState(timeline, 22);
 const after = watchState(timeline, 3);
 assert.deepEqual(before.derivedPressure, after.derivedPressure);
 assert.deepEqual(before.airflow, after.airflow);
 assert.equal(before.time, after.time);
 assert.equal(before.redistribution, 0);
 assert.equal(watchState(timeline, 11).redistribution, 1);
});
