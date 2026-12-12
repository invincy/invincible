import {audioGainAt} from '../video-studio/audio.js?v=2026112201';

// Stream the existing originals. Never decode an entire documentary for playback.
export function createPresentationAudio(timeline, resolveUrl, {makeAudio = () => new Audio(), now = () => performance.now() / 1000} = {}) {
 let active = [], position = 0, anchor = 0, playing = false, disposed = false, context = null;
 const urls = new Map(), pending = new Set();
 const clipsAt = time => timeline.audioClips.filter(clip => time >= clip.startSeconds && time < clip.startSeconds + clip.durationSeconds - 1e-6);
 const sourceTime = (clip, time) => clip.trimStart + (clip.loop ? (time - clip.startSeconds) % clip.sourceDurationSeconds : time - clip.startSeconds);
 function time() {
  if (!playing) return position;
  const narration = active.find(item => item.clip.role === 'voiceover');
  return narration ? Math.min(narration.clip.startSeconds + narration.clip.durationSeconds, narration.clip.startSeconds + narration.media.currentTime - narration.clip.trimStart) : Math.min(timeline.duration, position + now() - anchor);
 }
 function pause() { position = time(); playing = false; for (const item of active) item.media.pause(); return position; }
 function release(item) { item.media.pause(); item.node?.disconnect(); item.gain?.disconnect(); item.media.removeAttribute('src'); item.media.load(); }
 function waitFor(media, event, done) {
  if (done()) return Promise.resolve();
  return new Promise((resolve, reject) => {
   const finish = error => { clearTimeout(timer); pending.delete(cancel); media.removeEventListener(event, ready); media.removeEventListener('error', failed); error ? reject(error) : resolve(); };
   const cancel = () => finish(new DOMException('Presentation closed', 'AbortError'));
   const ready = () => { if (done()) finish(); };
   const failed = () => finish(Error('The original narration could not be loaded. Retry this lesson.'));
   const timer = setTimeout(() => finish(Error('Narration is taking too long to load. Retry on a stable connection.')), 20000);
   pending.add(cancel); media.addEventListener(event, ready); media.addEventListener('error', failed, {once: true});
  });
 }
 async function seek(time) {
  pause(); position = time;
  const wanted = clipsAt(time);
  for (const item of active.filter(item => !wanted.some(clip => clip.id === item.clip.id))) release(item);
  active = active.filter(item => wanted.some(clip => clip.id === item.clip.id));
  for (const clip of wanted) {
   let item = active.find(item => item.clip.id === clip.id);
   if (!item) {
    const media = makeAudio(); media.preload = 'metadata'; media.crossOrigin = 'anonymous';
    const ref = clip.fileId || clip.url;
    let saved = urls.get(ref);
    if (!saved || saved.expires < now()) { saved = {url: await resolveUrl(clip), expires: now() + 12 * 60}; urls.set(ref, saved); }
    if (disposed) throw new DOMException('Presentation closed', 'AbortError');
    media.src = saved.url; item = {clip, media}; active.push(item);
   }
   await waitFor(item.media, 'loadedmetadata', () => item.media.readyState >= 1);
   const end = clip.trimStart + (clip.loop ? clip.sourceDurationSeconds : clip.durationSeconds);
   if (end > item.media.duration + .025) throw Error('The saved narration trim exceeds the original recording: ' + clip.name);
   const target = sourceTime(clip, time);
   if (Math.abs(item.media.currentTime - target) > .005) {
    item.media.currentTime = target;
    await waitFor(item.media, 'seeked', () => !item.media.seeking && Math.abs(item.media.currentTime - target) < .05);
   }
  }
  if (disposed) throw new DOMException('Presentation closed', 'AbortError');
 }
 function updateGains(at) {
  for (const item of active) {
   const gain = audioGainAt(item.clip, at - item.clip.startSeconds);
   if (item.gain) item.gain.gain.value = gain;
   else item.media.volume = Math.min(1, gain);
   if (item.clip.loop && item.media.currentTime >= item.clip.trimStart + item.clip.sourceDurationSeconds) item.media.currentTime = sourceTime(item.clip, at);
  }
 }
 return {
  get time() { return time(); },
  matches(at) { const wanted = clipsAt(at); return wanted.length === active.length && wanted.every(clip => active.some(item => item.clip.id === clip.id)); },
  seek, pause, updateGains,
  async play() {
   if (disposed) throw new DOMException('Presentation closed', 'AbortError');
   if (!context && globalThis.AudioContext) context = new AudioContext();
   await context?.resume();
   for (const item of active) if (context && !item.node) { item.node = context.createMediaElementSource(item.media); item.gain = context.createGain(); item.node.connect(item.gain); item.gain.connect(context.destination); }
   updateGains(position);
   try { await Promise.all(active.map(item => item.media.play())); }
   catch (error) { for (const item of active) item.media.pause(); throw error; }
   anchor = now(); playing = true;
  },
  async destroy() { disposed = true; pause(); for (const cancel of pending) cancel(); for (const item of active) release(item); active = []; urls.clear(); await context?.close(); }
 };
}
