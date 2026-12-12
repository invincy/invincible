import test from 'node:test';
import assert from 'node:assert/strict';
import {chapterStops, activeStop, boundedFileCache, formatTime} from '../creator/presentation/model.js';
import {createPresentationController} from '../creator/presentation/controller.js';
import {journey} from '../learn/company-to-crown.js';
import {abortable} from '../creator/abortable.js';

test('chapter navigation follows stable scene IDs after retiming and supports historical rewind', () => {
 const manifest = {scenes: [{id: 'opening', startSeconds: 0}, {id: 'future', startSeconds: 8}, {id: 'rewind', startSeconds: 30}]};
 const chapters = [{sceneId: 'opening', date: '1700'}, {sceneId: 'future', date: '1857'}, {sceneId: 'rewind', date: '1600'}];
 let stops = chapterStops(manifest, chapters);
 assert.equal(activeStop(stops, 12).date, '1857'); assert.equal(activeStop(stops, 31).date, '1600');
 manifest.scenes[2].startSeconds = 32;
 stops = chapterStops(manifest, chapters); assert.equal(stops[2].time, 32);
 assert.throws(() => chapterStops(manifest, [{sceneId: 'missing'}]), /missing scene/);
 assert.equal(formatTime(260.7), '4:20');
});
test('journey catalogue holds project pointers and chapter metadata, never media copies', () => {
 assert.equal(journey.parts.length, 2);
 assert.equal(journey.parts[0].projectId, '884dd08c-6cf3-4e59-a94e-2f0ad5d1d1f0');
 assert.equal(journey.parts[1].projectId, '78e46fa4-09ad-459a-8f7b-67ceaece0415');
 assert.ok(journey.parts.every(part => part.chapters.length === 9 && !('manifest' in part) && !('assets' in part)));
});
test('media cache reuses originals, evicts by bytes and does not retain large files', async () => {
 const calls = [], cache = boundedFileCache(async id => { calls.push(id); return new Blob(['x'.repeat(id === 'large' ? 20 : 4)]); }, 8);
 const a = await cache.get('a'); await cache.get('b'); assert.equal(await cache.get('a'), a);
 await cache.get('c'); assert.equal(cache.bytes, 8);
 await cache.get('b'); assert.deepEqual(calls, ['a', 'b', 'c', 'b']);
 await cache.get('large'); assert.equal(cache.bytes, 8); cache.destroy(); assert.equal(cache.bytes, 0);
 await assert.rejects(cache.get('a'), /closed/);
});
function fixture() {
 let position = 0, live = false, callback, nextId = 0;
 const rendered = [], states = [];
 const renderer = {currentSceneId: '', sceneAt: t => ({id: t < 2 ? 'a' : 'b'}), async draw(t) { rendered.push(t); this.currentSceneId = this.sceneAt(t).id; }, async destroy() {}};
 const audio = {get time() { return position; }, async seek(t) { position = t; }, async play() { live = true; }, pause() { live = false; return position; }, matches() { return true; }, updateGains() {}, async destroy() { live = false; }};
 const controller = createPresentationController({renderer, audio, duration: 4, onState: s => states.push(s), requestFrame: fn => { callback = fn; return ++nextId; }, cancelFrame: () => { callback = null; }});
 return {controller, renderer, audio, states, rendered, advance: async t => { position = t; const fn = callback; callback = null; fn?.(); await new Promise(r => setImmediate(r)); }, get live() { return live; }};
}
test('play, pause, scene transitions, backward seek and completion use audio time', async () => {
 const f = fixture(); await f.controller.seek(0); await f.controller.play(); assert.equal(f.live, true);
 await f.advance(2.5); assert.equal(f.controller.state.time, 2.5); assert.equal(f.renderer.currentSceneId, 'b');
 await f.controller.seek(.5); assert.equal(f.controller.state.playing, true); assert.equal(f.renderer.currentSceneId, 'a');
 f.controller.pause(); assert.equal(f.controller.state.time, .5); assert.equal(f.live, false);
 await f.controller.play(); await f.advance(4); assert.equal(f.controller.state.playing, false); assert.equal(f.controller.state.time, 4);
 await f.controller.play(); assert.equal(f.controller.state.time, 0); await f.controller.destroy();
});
test('rapid seeks discard superseded work and restore only the latest audio position', async () => {
 const f = fixture(); await f.controller.seek(0);
 const tasks = [f.controller.seek(3), f.controller.seek(1), f.controller.seek(2.2)]; await Promise.all(tasks);
 assert.equal(f.controller.state.time, 2.2); assert.equal(f.audio.time, 2.2); assert.deepEqual(f.rendered, [0, 2.2]);
 await f.controller.destroy();
});
test('renderer failure stops narration and keeps retry possible', async () => {
 const f = fixture(), draw = f.renderer.draw.bind(f.renderer); f.renderer.draw = async () => { throw Error('Missing artwork'); };
 await assert.rejects(f.controller.seek(2), /Missing artwork/); assert.equal(f.controller.state.busy, false); assert.equal(f.live, false);
 f.renderer.draw = draw; await f.controller.seek(1); assert.equal(f.controller.state.time, 1); await f.controller.destroy();
});
test('a ready sequential scene handoff neither pauses nor seeks the recording', async () => {
 const f = fixture(); f.renderer.isReady = () => true; f.audio.isReady = () => true;
 let pauses = 0, seeks = 0, warmed = 0;
 const pause = f.audio.pause, seek = f.audio.seek;
 f.audio.pause = () => { pauses++; return pause(); }; f.audio.seek = async t => { seeks++; await seek(t); };
 f.renderer.prefetch = async () => { warmed++; }; f.audio.prefetch = async () => {};
 await f.controller.seek(0); await f.controller.play(); const before = {pauses, seeks};
 await f.advance(2.5);
 assert.equal(f.renderer.currentSceneId, 'b'); assert.equal(pauses, before.pauses); assert.equal(seeks, before.seeks);
 assert.equal(f.controller.state.busy, false); assert.ok(warmed > 0); await f.controller.destroy();
});
test('a genuinely cold sequential scene buffers without becoming a manual-seek loader', async () => {
 const f = fixture(); f.renderer.isReady = t => t < 2; await f.controller.seek(0); await f.controller.play();
 await f.advance(2.5); assert.ok(f.states.some(state => state.busy && state.busyKind === 'buffer'));
 assert.equal(f.controller.state.playing, true); await f.controller.destroy();
});
test('abandoned map preparation rejects immediately instead of waiting for a provider', async () => {
 const abort = new AbortController(), never = new Promise(() => {}), pending = abortable(never, abort.signal);
 abort.abort(); await assert.rejects(pending, error => error.name === 'AbortError');
});
