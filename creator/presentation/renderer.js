import {createStudioRenderer} from '../video-studio/adapters.js?v=2026121203';
import {visualFrameAt} from '../video-studio/model.js?v=2026120607';
import {abortable} from '../abortable.js?v=2026121203';

// Bounded double buffer: the visible scene plus one fully rendered successor.
// MP4 export uses the same renderer without speculative preloading.
export function createPresentationRenderer(canvas, manifest, timeline, brand, {getFile, mapAssets = [], makeRenderer = createStudioRenderer} = {}) {
 const entries = new Map(), failedPrefetch = new Set(), output = canvas.getContext('2d', {alpha: false});
 let key = '', disposed = false, queue = Promise.resolve(), sceneLoads = 0;
 const sceneAt = time => visualFrameAt(timeline, time)?.scene;
 function release(entry) {
  if (!entry || entry.closed) return;
  entry.closed = true; entry.abort.abort(); entry.renderer?.destroy(); entries.delete(entry.scene.id);
  entry.ready.catch(() => {});
 }
 function prune(keep) { for (const [id, entry] of entries) if (!keep.has(id)) release(entry); }
 function prepare(scene) {
  if (disposed) throw new DOMException('Presentation closed', 'AbortError');
  if (entries.has(scene.id)) return entries.get(scene.id);
  prune(new Set([key, scene.id]));
  const surface = document.createElement('canvas'); surface.width = canvas.width; surface.height = canvas.height;
  const entry = {scene, surface, abort: new AbortController(), renderer: null, warmed: false, closed: false};
  entries.set(scene.id, entry); sceneLoads++;
  entry.ready = (async () => {
   try {
    const source = scene.engineData.sourceId;
    const partial = {...manifest, scenes: [scene], mapSources: source ? manifest.mapSources.filter(item => item.id === source) : []};
    const renderer = await makeRenderer(surface, partial, {...timeline, scenes: [scene]}, brand, {getFile, mapAssets, signal: entry.abort.signal});
    entry.renderer = renderer;
    if (entry.closed || disposed) { renderer.destroy(); entry.abort.signal.throwIfAborted(); }
    await abortable(renderer.draw(scene.startSeconds, {signal: entry.abort.signal}), entry.abort.signal);
    if (renderer.missingAssets.length) throw Error('Missing artwork: ' + renderer.missingAssets.map(asset => asset.name).join(', '));
    entry.warmed = true; return entry;
   } catch (error) { entry.renderer?.destroy(); if (entries.get(scene.id) === entry) entries.delete(scene.id); throw error; }
  })();
  entry.ready.catch(() => {}); return entry;
 }
 async function render(time, options = {}) {
  if (disposed) throw new DOMException('Presentation closed', 'AbortError');
  options.signal?.throwIfAborted(); const scene = sceneAt(time); if (!scene) return;
  failedPrefetch.delete(scene.id);
  const entry = await abortable(prepare(scene).ready, options.signal);
  if (disposed || entry.closed) throw new DOMException('Presentation closed', 'AbortError');
  await entry.renderer.draw(time, {...options, signal: options.signal || entry.abort.signal});
  options.signal?.throwIfAborted(); if (disposed) return;
  // Present only the finished frame; warming another scene cannot touch this canvas.
  output.drawImage(entry.surface, 0, 0); key = scene.id;
 }
 return {
  sceneAt,
  get currentSceneId() { return key; },
  get sceneLoads() { return sceneLoads; },
  get cachedSceneCount() { return entries.size; },
  isReady(time) { return entries.get(sceneAt(time)?.id)?.warmed === true; },
  prefetch(time) {
   const current = sceneAt(time); if (!current || current.id !== key || disposed) return Promise.resolve();
   const next = timeline.scenes[timeline.scenes.findIndex(scene => scene.id === current.id) + 1];
   prune(new Set([key, next?.id]));
   if (!next || failedPrefetch.has(next.id)) return Promise.resolve();
   return prepare(next).ready.catch(error => { if (error.name !== 'AbortError') failedPrefetch.add(next.id); throw error; });
  },
  draw(time, options) { const task = queue.then(() => render(time, options)); queue = task.catch(() => {}); return task; },
  async destroy() { disposed = true; for (const entry of [...entries.values()]) release(entry); await queue; key = ''; }
 };
}
