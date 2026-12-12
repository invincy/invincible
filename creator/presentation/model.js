// Presentation metadata points at native projects. It never owns a media copy.
export function chapterStops(manifest, chapters = []) {
 const scenes = new Map(manifest.scenes.map(scene => [scene.id, scene]));
 return chapters.map(chapter => {
  const scene = scenes.get(chapter.sceneId);
  if (!scene) throw Error('A chapter points to a missing scene: ' + chapter.sceneId);
  return {...chapter, time: scene.startSeconds};
 }).sort((a, b) => a.time - b.time);
}
export function activeStop(stops, time) {
 return stops.filter(stop => stop.time <= time + 1e-6).at(-1) || stops[0] || null;
}
export function formatTime(seconds) {
 const value = Math.max(0, Math.floor(seconds));
 return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
}
export function boundedFileCache(load, maxBytes = 24 * 1024 * 1024) {
 const entries = new Map(); let bytes = 0, disposed = false;
 return {
  async get(id) {
   if (disposed) throw new DOMException('Presentation closed', 'AbortError');
   if (entries.has(id)) { const file = entries.get(id); entries.delete(id); entries.set(id, file); return file; }
   const file = await load(id);
   if (!file || disposed) throw new DOMException('Media unavailable or presentation closed', 'AbortError');
   // Large originals are used by their caller but do not occupy the shared cache.
   if (file.size <= maxBytes) {
    while (bytes + file.size > maxBytes && entries.size) { const key = entries.keys().next().value; bytes -= entries.get(key).size; entries.delete(key); }
    if (!entries.has(id)) { entries.set(id, file); bytes += file.size; }
   }
   return file;
  },
  get bytes() { return bytes; },
  clear() { entries.clear(); bytes = 0; },
  destroy() { disposed = true; entries.clear(); bytes = 0; }
 };
}
