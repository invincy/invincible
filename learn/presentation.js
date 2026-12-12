import {journey} from './company-to-crown.js?v=2026121201';
import {chapterStops, activeStop, formatTime} from '../creator/presentation/model.js?v=2026121201';

const $ = id => document.getElementById(id);
const params = new URL(location.href).searchParams;
let partIndex = params.get('part') === '2' ? 1 : 0;
let session = null, draft = null, media = null, stops = [], loading = false, epoch = 0, exporting = null, account = null, authModule = null, stopAuth = null, mutedErrors = false;
const actions = ['play', 'previous', 'next', 'seek', 'export'];
function status(text, error = false) { $('status').textContent = text; $('status').classList.toggle('error', error); }
function notice(text) { $('stageNotice').hidden = !text; $('stageMessage').textContent = text; }
function enable(value) { for (const key of actions) $(key).disabled = !value; }
function run(task) { Promise.resolve().then(task).catch(error => { if (error.name !== 'AbortError' && !mutedErrors) { notice(''); status(error.message, true); } }); }
function update(state) {
 if (!session && !loading) return;
 $('elapsed').textContent = formatTime(state.time); $('seek').value = state.time;
 $('play').setAttribute('aria-label', state.playing ? 'Pause narration' : 'Play narration');
 $('playPath').setAttribute('d', state.playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'm8 5 11 7-11 7z');
 const stop = activeStop(stops, state.time);
 if (stop) $('historicalDate').textContent = stop.date;
 for (const button of $('chapters').children) button.setAttribute('aria-current', button.dataset.scene === stop?.sceneId ? 'step' : 'false');
 const scene = session?.renderer.sceneAt(Math.min(state.time, Math.max(0, state.duration - 1e-6)));
 if (scene) { $('sceneName').textContent = scene.name || 'Scene'; $('sceneCount').textContent = `${session.timeline.scenes.indexOf(scene) + 1} / ${session.timeline.scenes.length}`; }
 notice(state.busy ? 'Preparing this scene…' : '');
 if (state.error) status(state.error.message, true);
 else if (state.playing) status('');
}
function renderPart() {
 const part = journey.parts[partIndex];
 document.querySelectorAll('[data-part]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.part) === partIndex)));
 $('start').querySelector('span').textContent = 'Open ' + part.title;
 $('historicalDate').textContent = part.period;
 $('edit').href = '../creator/project.html?id=' + encodeURIComponent(part.projectId) + '&area=Video%20Studio';
 $('chapters').replaceChildren(...part.chapters.map((chapter, index) => {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'chapter'; button.dataset.scene = chapter.sceneId;
  const year = document.createElement('span'); year.textContent = chapter.date;
  button.append(year, document.createTextNode(chapter.label));
  button.setAttribute('aria-label', `${chapter.label}, ${chapter.date}`); button.disabled = !session;
  button.onclick = () => run(() => session.controller.seek(stops[index].time)); return button;
 }));
}
async function ensureAccount() {
 authModule ??= await import('../shared/firebase-client.js');
 await authModule.authReady;
 const user = authModule.auth.currentUser;
 if (!user) { $('signIn').hidden = false; throw Error('Sign in below to open your saved presentation.'); }
 account = user.uid;
 if (!stopAuth) stopAuth = await authModule.observeAuth(user => {
  if (account && user?.uid !== account) run(async () => { epoch++; loading = false; $('start').disabled = false; exporting?.abort(); account = null; const old = session; session = null; draft = null; media = null; await old?.destroy(); $('picture').hidden = true; $('opening').hidden = false; notice(''); enable(false); renderPart(); status('Your account changed. Open the presentation again.', true); });
 });
 $('signIn').hidden = true; return account;
}
async function open({at = 0, resume = false} = {}) {
 if (loading || exporting) return;
 loading = true; const token = ++epoch; enable(false); $('start').disabled = true; notice('Opening your saved presentation…'); status('');
 try {
  const uid = await ensureAccount();
  const [{createMediaClient}, runtime] = await Promise.all([import('../creator/media-library.js?v=2026112201'), import('../creator/presentation/runtime.js?v=2026121201')]);
  media = createMediaClient(uid);
  const saved = await media.loadDraft(journey.parts[partIndex].projectId);
  if (token !== epoch) return;
  // Resolve navigation against this exact saved revision, not hardcoded seconds.
  const data = runtime.readPresentationDraft(saved); const nextStops = chapterStops(data.manifest, journey.parts[partIndex].chapters);
  await session?.destroy(); if (token !== epoch) return;
  draft = saved; stops = nextStops;
  session = runtime.mountPresentation({canvas: $('picture'), draft, media, onState: update});
  $('opening').hidden = true; $('picture').hidden = false; $('seek').max = session.timeline.duration;
  $('duration').textContent = formatTime(session.timeline.duration); $('revision').textContent = 'Saved revision ' + session.revision;
  renderPart(); enable(true);
  await session.controller.seek(at, {resume});
  if (token !== epoch) return;
  status('Ready. Play the narration or choose a chapter.');
 } catch (error) {
  if (token === epoch) { await session?.destroy(); session = null; draft = null; enable(false); renderPart(); $('opening').hidden = false; $('picture').hidden = true; notice(''); throw error; }
 } finally { if (token === epoch) { loading = false; $('start').disabled = false; notice(''); } }
}
async function switchPart(index) {
 if (loading || exporting || index === partIndex) return;
 const wasOpen = !!session;
 epoch++; await session?.destroy(); session = null; draft = null; stops = []; partIndex = index;
 $('picture').hidden = true; $('opening').hidden = false; enable(false);
 $('elapsed').textContent = '0:00'; $('duration').textContent = '—'; $('seek').value = 0; $('sceneCount').textContent = ''; $('revision').textContent = '';
 $('sceneName').textContent = index ? 'Maratha wars, annexation and the Crown' : 'Trade, battles and the making of Company rule';
 const url = new URL(location.href); url.searchParams.set('part', String(index + 1)); history.replaceState(null, '', url);
 renderPart(); if (wasOpen) await open();
}
$('start').onclick = () => run(() => open());
document.querySelectorAll('[data-part]').forEach(button => button.onclick = () => run(() => switchPart(Number(button.dataset.part))));
$('play').onclick = () => run(() => session.controller.state.playing ? session.controller.pause() : session.controller.play());
function adjacent(direction) {
 if (!session) return;
 const time = session.controller.state.time, scenes = session.timeline.scenes, scene = session.renderer.sceneAt(time), index = scenes.findIndex(item => item.id === scene?.id);
 const target = direction < 0 && time - (scene?.startSeconds || 0) > 2 ? scene : scenes[Math.max(0, Math.min(scenes.length - 1, index + direction))];
 return session.controller.seek(target.startSeconds);
}
$('previous').onclick = () => run(() => adjacent(-1)); $('next').onclick = () => run(() => adjacent(1));
let scrubbing = false, resumeScrub = false;
function beginScrub() { if (!scrubbing && session) { resumeScrub = session.controller.state.playing; session.controller.pause(); scrubbing = true; } }
$('seek').oninput = () => { const target = $('seek').value; beginScrub(); $('seek').value = target; $('elapsed').textContent = formatTime(Number(target)); };
$('seek').onchange = () => { const value = Number($('seek').value), resume = resumeScrub; scrubbing = false; run(() => session.controller.seek(value, {resume})); };
$('fullscreen').onclick = () => run(async () => { if (document.fullscreenElement) await document.exitFullscreen(); else await document.querySelector('.presentation').requestFullscreen(); });
document.addEventListener('fullscreenchange', () => $('fullscreen').setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'));
document.addEventListener('keydown', event => {
 if (!session || loading || exporting || /INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|A/.test(event.target.tagName)) return;
 if (event.code === 'Space') { event.preventDefault(); $('play').click(); }
 if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); run(() => session.controller.seek(session.controller.state.time + (event.key === 'ArrowRight' ? 10 : -10))); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) session?.controller.pause(); });
$('googleSignIn').onclick = () => run(async () => {
 const {GoogleAuthProvider, signInWithPopup} = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js');
 const {auth} = await import('../shared/firebase-client.js'); await signInWithPopup(auth, new GoogleAuthProvider()); $('signIn').hidden = true; await open();
});
$('export').onclick = () => run(async () => {
 if (!session || exporting) return;
 session.controller.pause(); const position = session.controller.state.time;
 exporting = new AbortController(); enable(false); $('cancelExport').hidden = false;
 // Release the preview map before export allocates its single map context.
 await session.renderer.destroy();
 try {
  const {exportPresentation} = await import('../creator/presentation/runtime.js?v=2026121201');
  const blob = await exportPresentation({draft, media, signal: exporting.signal, onProgress: progress => status('Exporting narrated MP4 · ' + Math.round(progress.progress * 100) + '%')});
  const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'Company-to-Crown-' + (partIndex + 1) + '.mp4'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  status('MP4 ready. The original scenes and narration remain unchanged.');
 } finally {
  exporting = null; $('cancelExport').hidden = true;
  const message = $('status').textContent;
  if (account && draft && media) { const runtime = await import('../creator/presentation/runtime.js?v=2026121201'); await session?.destroy(); session = runtime.mountPresentation({canvas: $('picture'), draft, media, onState: update}); await session.controller.seek(position); enable(true); status(message); }
 }
});
$('cancelExport').onclick = () => exporting?.abort();
window.addEventListener('pagehide', () => { mutedErrors = true; epoch++; exporting?.abort(); session?.destroy(); stopAuth?.(); });
renderPart();
