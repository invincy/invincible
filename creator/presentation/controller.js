// Audio supplies the clock; prepared scene handoffs never restart its recording.
export function createPresentationController({renderer, audio, duration, onState = () => {}, requestFrame = requestAnimationFrame, cancelFrame = cancelAnimationFrame}) {
 let time = 0, playing = false, busy = false, busyKind = '', disposed = false, generation = 0, frame = 0, work = Promise.resolve();
 const state = () => ({time, playing, busy, busyKind, duration});
 const publish = () => { if (!disposed) onState(state()); };
 function warm(at) {
  if (disposed) return;
  // A failed speculative load must not stop the scene that is already playing.
  Promise.resolve().then(() => renderer.prefetch?.(at)).catch(() => {});
  Promise.resolve().then(() => audio.prefetch?.(at)).catch(() => {});
 }
 function stop() { generation++; cancelFrame(frame); frame = 0; if (playing) time = audio.pause(); else audio.pause(); playing = false; busy = false; busyKind = ''; publish(); }
 function schedule(token) { if (playing && !disposed && token === generation) frame = requestFrame(() => { const task = work.catch(() => {}).then(() => tick(token)); work = task; }); }
 async function tick(token) {
  if (disposed || token !== generation || !playing) return;
  try {
   time = Math.max(0, Math.min(duration, audio.time));
   if (time >= duration - 1e-5) { stop(); time = duration; await renderer.draw(Math.max(0, duration - 1e-6)); publish(); return; }
   const coldScene = renderer.isReady ? !renderer.isReady(time) : false;
   const newAudio = !audio.matches(time);
   if (coldScene || newAudio) {
    audio.pause(); busy = coldScene || (audio.isReady ? !audio.isReady(time) : false); busyKind = busy ? 'buffer' : ''; publish();
    await renderer.draw(time); if (token !== generation || disposed) return;
    await audio.seek(time); if (token !== generation || disposed) return;
    await audio.play(); if (token !== generation || disposed) { audio.pause(); return; }
    busy = false; busyKind = '';
   } else { audio.updateGains(time); await renderer.draw(time); }
   if (token !== generation || disposed) return;
   publish(); warm(time); schedule(token);
  } catch (error) { stop(); if (!disposed && token + 1 === generation) onState({...state(), error}); }
 }
 function seek(value, {resume = playing, kind = 'seek'} = {}) {
  stop(); const token = generation; time = Math.max(0, Math.min(duration, value));
  busy = (renderer.isReady ? !renderer.isReady(time) : true) || (audio.isReady ? !audio.isReady(time) : false); busyKind = busy ? kind : ''; if (busy) publish();
  const target = time;
  const task = work.catch(() => {}).then(async () => {
   if (disposed || token !== generation) return;
   try {
    await renderer.draw(Math.min(target, Math.max(0, duration - 1e-6))); if (disposed || token !== generation) return;
    await audio.seek(target); if (disposed || token !== generation) return;
    if (resume && target < duration) { await audio.play(); if (disposed || token !== generation) { audio.pause(); return; } playing = true; }
    busy = false; busyKind = ''; publish(); warm(target); schedule(token);
   } catch (error) { if (!disposed && token === generation) { audio.pause(); playing = false; busy = false; busyKind = ''; onState({...state(), error}); } throw error; }
  });
  work = task; return task;
 }
 return {
  get state() { return state(); },
  seek,
  play() { return seek(time >= duration - .01 ? 0 : time, {resume: true}); },
  pause: stop,
  async destroy() { stop(); disposed = true; await audio.destroy(); await renderer.destroy(); await work.catch(() => {}); }
 };
}
