// A viewing guide, not a second playback state. Rotation never restarts audio.
export function mountMobileView({root, presentation, fullscreenButton, onPortrait = () => {}}) {
 const heading = root.querySelector('[data-view-heading]'), copy = root.querySelector('[data-view-copy]');
 const enter = root.querySelector('[data-view-fullscreen]'), dismiss = root.querySelector('[data-view-dismiss]');
 let dismissed = false, lastPortrait, locked = false, disposed = false;
 const isMobile = () => matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) <= 600;
 function update() {
  if (disposed) return;
  const portrait = innerHeight > innerWidth, fullscreen = document.fullscreenElement === presentation;
  if (portrait !== lastPortrait) dismissed = false;
  lastPortrait = portrait;
  const supported = document.fullscreenEnabled && typeof presentation.requestFullscreen === 'function';
  root.dataset.portrait = String(portrait);
  root.hidden = !isMobile() || dismissed || (fullscreen && !portrait);
  heading.textContent = portrait ? 'Turn your phone sideways' : 'Use fullscreen';
  copy.textContent = portrait ? 'This presentation is made for landscape. Turn your phone sideways, then enter fullscreen.' : 'Use fullscreen for a larger map and clearer labels.';
  enter.hidden = !supported || fullscreen;
  dismiss.textContent = portrait ? 'Continue in browser' : 'Not now';
  if (!supported) copy.textContent = portrait ? 'Turn your phone sideways for the full landscape presentation. Fullscreen is unavailable in this browser.' : 'Keep your phone sideways for the clearest view. Fullscreen is unavailable in this browser.';
  fullscreenButton.setAttribute('aria-label', fullscreen ? 'Exit fullscreen' : 'Enter fullscreen');
  if (!root.hidden && portrait) onPortrait();
 }
 async function enterFullscreen() {
  try {
   // Invoke directly from the tap, before any asynchronous work consumes it.
   await presentation.requestFullscreen();
   if (isMobile() && screen.orientation?.lock) {
    try { await screen.orientation.lock('landscape'); locked = true; } catch { /* Manual rotation remains available. */ }
   }
   update();
  } catch {
   copy.textContent = 'Your browser could not enter fullscreen. Turn your phone sideways and continue in the browser.';
  }
 }
 function changedFullscreen() {
  if (!document.fullscreenElement && locked) { screen.orientation?.unlock?.(); locked = false; }
  update();
 }
 enter.onclick = enterFullscreen;
 dismiss.onclick = () => { dismissed = true; update(); };
 fullscreenButton.onclick = async () => {
  if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch { /* Keep the current view. */ } }
  else await enterFullscreen();
 };
 window.addEventListener('resize', update);
 document.addEventListener('fullscreenchange', changedFullscreen);
 update();
 return {destroy() { disposed = true; window.removeEventListener('resize', update); document.removeEventListener('fullscreenchange', changedFullscreen); if (locked) screen.orientation?.unlock?.(); }};
}
