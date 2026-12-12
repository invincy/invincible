import {audioGainAt} from '../video-studio/audio.js?v=2026112201';

// Stream originals and prepare only the active clips plus the next audio boundary.
export function createPresentationAudio(timeline, resolveUrl, {makeAudio = () => new Audio(), now = () => performance.now() / 1000} = {}) {
 let active = [], position = 0, anchor = 0, playing = false, disposed = false, context = null;
 const entries = new Map(), urls = new Map(), failedPrefetch = new Set();
 const clipsAt = time => timeline.audioClips.filter(clip => time >= clip.startSeconds && time < clip.startSeconds + clip.durationSeconds - 1e-6);
 const sourceTime = (clip, time) => clip.trimStart + (clip.loop ? (time - clip.startSeconds) % clip.sourceDurationSeconds : time - clip.startSeconds);
 function time() {
  if (!playing) return position;
  const narration = active.find(item => item.clip.role === 'voiceover');
  return narration ? Math.min(narration.clip.startSeconds + narration.clip.durationSeconds, narration.clip.startSeconds + narration.media.currentTime - narration.clip.trimStart) : Math.min(timeline.duration, position + now() - anchor);
 }
 function pause() { position = time(); playing = false; for (const item of active) item.media.pause(); return position; }
 function release(item) { item.abort.abort(); item.media.pause(); item.node?.disconnect(); item.gain?.disconnect(); item.media.removeAttribute('src'); item.media.load(); entries.delete(item.clip.id); }
 function waitFor(media, event, done, signal) {
  signal.throwIfAborted(); if (done()) return Promise.resolve();
  return new Promise((resolve, reject) => {
   const finish = error => { clearTimeout(timer); media.removeEventListener(event, ready); media.removeEventListener('error', failed); signal.removeEventListener('abort', cancel); error ? reject(error) : resolve(); };
   const cancel = () => finish(new DOMException('Presentation closed', 'AbortError'));
   const ready = () => { if (done()) finish(); };
   const failed = () => finish(Error('The original narration could not be loaded. Retry this lesson.'));
   const timer = setTimeout(() => finish(Error('Narration is taking too long to load. Retry on a stable connection.')), 20000);
   signal.addEventListener('abort', cancel, {once: true}); media.addEventListener(event, ready); media.addEventListener('error', failed, {once: true});
  });
 }
 async function place(item, at, buffer = false) {
  const {media, clip, abort} = item, target = sourceTime(clip, at);
  if (Math.abs(media.currentTime - target) > .005) { media.currentTime = target; await waitFor(media, 'seeked', () => !media.seeking && Math.abs(media.currentTime - target) < .05, abort.signal); }
  if (buffer) await waitFor(media, 'canplay', () => media.readyState >= 3, abort.signal);
 }
 function ensure(clip) {
  if (entries.has(clip.id)) return entries.get(clip.id);
  const ref = clip.fileId || clip.url;
  // Reuse an idle original after an inserted narration, including its decoder.
  let item = [...entries.values()].find(item => item.prepared && !active.includes(item) && !clipsAt(position).some(clip => clip.id === item.clip.id) && (item.clip.fileId || item.clip.url) === ref);
  if (item) { entries.delete(item.clip.id); item.clip = clip; item.prepared = false; }
  else { const media = makeAudio(); media.preload = 'auto'; media.crossOrigin = 'anonymous'; item = {clip, media, abort: new AbortController(), loaded: false}; }
  entries.set(clip.id, item);
  item.ready = (async () => {
   if (!item.loaded) {
    let saved = urls.get(ref);
    if (!saved || saved.expires < now()) { saved = {url: await resolveUrl(clip), expires: now() + 12 * 60}; urls.set(ref, saved); }
    item.abort.signal.throwIfAborted(); if (disposed) throw new DOMException('Presentation closed', 'AbortError');
    item.media.src = saved.url;
    await waitFor(item.media, 'loadedmetadata', () => item.media.readyState >= 1, item.abort.signal);
    item.loaded = true;
   }
   const end = clip.trimStart + (clip.loop ? clip.sourceDurationSeconds : clip.durationSeconds);
   if (end > item.media.duration + .025) throw Error('The saved narration trim exceeds the original recording: ' + clip.name);
   await place(item, clip.startSeconds, true); item.prepared = true; return item;
  })();
  item.ready.catch(() => { if (entries.get(clip.id) === item && !active.includes(item)) release(item); });
  return item;
 }
 function upcoming(at) { const times = timeline.audioClips.filter(clip => clip.startSeconds > at + 1e-6).map(clip => clip.startSeconds); return times.length ? timeline.audioClips.filter(clip => clip.startSeconds === Math.min(...times)) : []; }
 function prune(next) { const keep = new Set([...active.map(item => item.clip.id), ...next.map(clip => clip.id)]); for (const [id, item] of entries) if (!keep.has(id)) release(item); }
 function prefetch(at) {
  if (disposed) return Promise.resolve();
  const next = upcoming(at), items = next.filter(clip => !failedPrefetch.has(clip.id)).map(ensure);
  for (const item of items) if (item.prepared && !active.includes(item) && Math.abs(item.media.currentTime - item.clip.trimStart) > .005) {
   item.prepared = false; item.ready = place(item, item.clip.startSeconds, true).then(() => { item.prepared = true; return item; }); item.ready.catch(() => {});
  }
  prune(next);
  return Promise.all(items.map(item => item.ready.catch(error => { if (error.name !== 'AbortError') failedPrefetch.add(item.clip.id); throw error; })));
 }
 async function seek(at) {
  pause(); position = at; active = [];
  const wanted = clipsAt(at); for (const clip of wanted) failedPrefetch.delete(clip.id);
  const keep = new Set();
  for (const clip of [...wanted, ...upcoming(at)]) {
   const existing = entries.get(clip.id) || [...entries.values()].find(item => item.prepared && !keep.has(item) && (item.clip.fileId || item.clip.url) === (clip.fileId || clip.url));
   if (existing) keep.add(existing);
  }
  for (const item of [...entries.values()]) if (!keep.has(item)) release(item);
  const items = wanted.map(ensure);
  await Promise.all(items.map(item => item.ready));
  for (const item of items) await place(item, at, true);
  if (disposed) throw new DOMException('Presentation closed', 'AbortError');
  active = items;
 }
 function updateGains(at) {
  for (const item of active) {
   const gain = audioGainAt(item.clip, at - item.clip.startSeconds);
   if (item.gain) item.gain.gain.value = gain; else item.media.volume = Math.min(1, gain);
   if (item.clip.loop && item.media.currentTime >= item.clip.trimStart + item.clip.sourceDurationSeconds) item.media.currentTime = sourceTime(item.clip, at);
  }
 }
 return {
  get time() { return time(); },
  get preparedClipCount() { return entries.size; },
  matches(at) { const wanted = clipsAt(at); return wanted.length === active.length && wanted.every(clip => active.some(item => item.clip.id === clip.id)); },
  isReady(at) { return clipsAt(at).every(clip => entries.get(clip.id)?.prepared); },
  seek, pause, updateGains, prefetch,
  async play() {
   if (disposed) throw new DOMException('Presentation closed', 'AbortError');
   if (!context && globalThis.AudioContext) context = new AudioContext(); await context?.resume();
   for (const item of active) if (context && !item.node) { item.node = context.createMediaElementSource(item.media); item.gain = context.createGain(); item.node.connect(item.gain); item.gain.connect(context.destination); }
   updateGains(position);
   try { await Promise.all(active.map(item => item.media.play())); } catch (error) { for (const item of active) item.media.pause(); throw error; }
   anchor = now(); playing = true;
  },
  async destroy() { disposed = true; pause(); for (const item of [...entries.values()]) release(item); active = []; urls.clear(); await context?.close(); }
 };
}
