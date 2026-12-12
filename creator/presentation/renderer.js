import {createStudioRenderer} from '../video-studio/adapters.js?v=2026120607';
import {visualFrameAt} from '../video-studio/model.js?v=2026120607';

// One native scene renderer at a time bounds decoded artwork and WebGL contexts.
// Both web playback and MP4 export call this exact timestamp-driven draw function.
export function createPresentationRenderer(canvas, manifest, timeline, brand, {getFile, mapAssets = []} = {}) {
 let renderer = null, key = '', disposed = false, queue = Promise.resolve();
 let sceneLoads = 0;
 const sceneAt = time => visualFrameAt(timeline, time)?.scene;
 async function render(time, options = {}) {
  if (disposed) throw new DOMException('Presentation closed', 'AbortError');
  const scene = sceneAt(time);
  if (!scene) return;
  if (key !== scene.id) {
   renderer?.destroy(); renderer = null; key = '';
   const source = scene.engineData.sourceId;
   const partial = {...manifest, scenes: [scene], mapSources: source ? manifest.mapSources.filter(item => item.id === source) : []};
   const next = await createStudioRenderer(canvas, partial, {...timeline, scenes: [scene]}, brand, {getFile, mapAssets, signal: options.signal});
   if (disposed) { next.destroy(); throw new DOMException('Presentation closed', 'AbortError'); }
   renderer = next; key = scene.id; sceneLoads++;
  }
  await renderer.draw(time, options);
  if (renderer.missingAssets.length) throw Error('Missing artwork: ' + renderer.missingAssets.map(asset => asset.name).join(', '));
 }
 return {
  sceneAt,
  get currentSceneId() { return key; },
  get sceneLoads() { return sceneLoads; },
  draw(time, options) { const task = queue.then(() => render(time, options)); queue = task.catch(() => {}); return task; },
  async destroy() { disposed = true; await queue; renderer?.destroy(); renderer = null; key = ''; }
 };
}
