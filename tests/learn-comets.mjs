import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {orbitState,ORBIT,makeTimeline,orders,scenes} from '../learn/geography/comets/model.js';
import {recordings} from '../learn/geography/comets/recordings.js';
test('Sun at focus: perihelion, aphelion and mirrored journey',()=>{
 const a=orbitState(0),p=orbitState(.5),b=orbitState(1);
 assert.ok(Math.abs(p.distance-ORBIT.a*(1-ORBIT.e))<1e-10);assert.ok(Math.abs(a.distance-ORBIT.a*(1+ORBIT.e))<1e-10);
 assert.ok(Math.abs(a.distance-b.distance)<1e-10);assert.ok(p.activity>a.activity);
 for(const q of [.08,.2,.35,.47]){let i=orbitState(q),o=orbitState(1-q);assert.ok(Math.abs(i.distance-o.distance)<1e-10);assert.ok(i.dot<0&&o.dot>0);assert.ok(Math.abs(i.radial.x*i.x+i.radial.y*i.y-i.distance)<1e-9)}
});
test('only six shared Learn/Short beats, landscape uses tailored bridges and exact original audio',()=>{
 assert.deepEqual(orders.learn,scenes.map(s=>s.id));assert.deepEqual(orders.short,orders.learn);assert.equal(orders.documentary[0],'bridge');assert.equal(orders.documentary.at(-1),'link');assert.ok(!orders.documentary.includes('hook'));
 for(const r of recordings){const b=readFileSync(new URL('../learn/geography/comets/audio/'+r.file,import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),r.sha256);assert.equal(b.length,r.bytes);assert.equal(r.playbackRate,1);assert.equal(r.finalSpeed,1.2)}
 const a=makeTimeline(recordings,'short'),b=makeTimeline(recordings,'documentary');assert.ok(a.duration>=45&&a.duration<=60);assert.ok(b.duration>=70&&b.duration<=100);assert.ok(a.audioClips.every(x=>x.trimStart===.1));
});
