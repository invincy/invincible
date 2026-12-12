import {circulationState, lessonTimeline, watchState, beatAt, clamp} from './model.js';
import {mountCirculationScene} from './scene.js';
import {recordings} from './recordings.js';
import {createPresentationAudio} from '../../creator/presentation/audio.js?v=2026121203';
import {createPresentationController} from '../../creator/presentation/controller.js?v=2026121203';
import {formatTime} from '../../creator/presentation/model.js?v=2026121201';

document.title = 'Why air moves · Geography · AdiChimp';
document.body.className = 'geography';
const host = document.querySelector('#lesson');
host.className = 'geo-shell';
host.innerHTML = `
 <header class="geo-header"><a class="geo-brand" href="../creator/" aria-label="AdiChimp Creator Studio">ADICHIMP</a>
  <nav aria-label="Learning subjects"><a href="?part=1">History</a><a href="?subject=geography" aria-current="page">Geography</a></nav></header>
 <div class="geo-intro"><div><span class="geo-eyebrow">THE INDIAN MONSOON · FOUNDATIONS</span><h1>Why does air move?</h1><p>Heat a patch of ground. Follow the air.<br>Discover the circulation behind the wind.</p></div><span class="geo-chapter">01 / Heating & pressure</span></div>
 <section aria-label="Interactive atmospheric circulation lesson">
  <div class="geo-lab">
   <div class="geo-visual"><div class="geo-visual-heading"><span id="sceneHeading">Two neighbouring air columns</span><span>Illustrative cross-section</span></div>
    <div id="circulation"></div>
    <p class="geo-comparison" id="comparison">Compare left and right at the same height.</p>
    <div class="geo-key"><span><i></i>Cool-side airflow</span><span><i></i>Warm-side airflow</span></div>
   </div>
   <aside class="geo-panel" aria-label="Lesson controls">
    <div class="geo-modes" role="group" aria-label="Lesson mode"><button id="watchMode" aria-pressed="true">Watch</button><button id="exploreMode" aria-pressed="false">Explore</button></div>
    <h2 id="beatTitle">Start with two air columns</h2>
    <p class="geo-mode-caption" id="modeCaption">Play the explanation, or take control in Explore.</p>
    <div class="geo-heating"><div class="geo-slider-heading"><label for="heating">Ground heating</label><output id="heatValue" for="heating">0%</output></div>
     <input id="heating" type="range" min="0" max="100" step="1" value="0" aria-describedby="heatingHelp" disabled>
     <div class="geo-slider-ends" id="heatingHelp"><span>Equal temperature</span><span>Stronger contrast</span></div></div>
    <label class="geo-toggle"><input type="checkbox" id="pressureLabels" checked>Show relative pressure</label>
    <div class="geo-experiment"><strong id="experimentTitle">One thing to notice</strong><p id="experiment">No temperature contrast. No organised circulation.</p><button id="resetHeating" class="geo-small-button" hidden>Reset heating</button></div>
    <details class="geo-assess"><summary>Check your understanding <span aria-hidden="true">↗</span></summary><p>Before air has moved between columns, does heating alone have to lower surface pressure?</p><button data-answer="yes" aria-pressed="false">Yes, immediately</button><button data-answer="no" aria-pressed="false">No, column mass matters</button><p id="answerFeedback" role="status"></p></details>
   </aside>
  </div>
  <div id="geoTransport" class="geo-transport" aria-label="Narration playback">
   <button id="geoPlay" class="geo-main-button" aria-label="Play narration"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="geoPlayPath" d="m8 5 11 7-11 7z"/></svg><span id="playLabel">Play</span></button>
   <button id="geoReplay" class="geo-replay" aria-label="Replay lesson" title="Replay lesson"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 0 5M4 4v6h6"/></svg></button>
   <input id="geoSeek" type="range" min="0" max="100" step="0.01" value="0" aria-label="Narration position">
   <span id="geoClock" class="geo-clock">0:00</span>
  </div>
  <nav id="geoBeats" class="geo-beats" aria-label="Lesson steps"></nav>
  <p id="geoStatus" class="geo-status" role="status" aria-live="polite">Hindi + English · Aoede narration</p>
 </section>
 <footer class="geo-foot"><details><summary>How this model works & sources <span aria-hidden="true">↗</span></summary><p>This is a simplified two-column model of thermal circulation, not a forecast. Heating changes column thickness; redistribution changes column mass and surface pressure. In Explore, the model shows an established circulation. Pressure is compared horizontally at equal altitude and decreases with height in both columns. Arrows show direction; their sizes are illustrative. Earth’s rotation, friction, moisture and transient weather are outside this experiment.</p><p>Based on <a href="https://cimss.ssec.wisc.edu/wxwise/gifs/seabrz.html" target="_blank" rel="noopener">University of Wisconsin–Madison: sea-breeze circulation</a> and <a href="https://www.noaa.gov/jetstream/ocean/sea-breeze" target="_blank" rel="noopener">NOAA: The Sea Breeze</a>.</p></details><span class="geo-next">Next in the journey: rotation → pressure belts → monsoon</span></footer>`;
const $ = id => document.getElementById(id);
// Keep playback with the diagram at every viewport, above the longer controls.
document.querySelector('.geo-visual').append($('geoTransport'), $('geoBeats'));
const timeline = lessonTimeline(recordings.map(recording => ({...recording, url: new URL('./audio/' + recording.file, import.meta.url).href})));
const scene = mountCirculationScene($('circulation'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let mode = 'watch', labels = true, state = watchState(timeline, 0), exploreTime = 0, exploreFrame = 0, lastExploreFrame = 0, closed = false, clearErrorOnSuccess = false;
const titles = ['Two neighbouring air columns', 'Heating changes the warm column', 'The upper pressure difference', 'The surface pressure difference', 'One complete circulation', 'Now test the mechanism'];
const observations = [
 'No temperature contrast. No organised circulation.',
 'Air can expand without immediately changing the total mass above the ground.',
 'At the same upper height, the warmer column has higher pressure. Air flows toward the cooler column.',
 'Redistributing air lowers surface pressure on the warm side. Surface air moves toward it.',
 'Surface inflow, ascent, upper return flow and descent complete the loop.',
 'Try zero heating, then increase it. What changes in the airflow?'
];
function status(message, error = false) { $('geoStatus').textContent = message; $('geoStatus').classList.toggle('error', error); }
function draw(next) {
 state = next; scene.draw(state, {reducedMotion: reducedMotion.matches});
 $('heating').value = Math.round(state.heating * 100); $('heatValue').value = Math.round(state.heating * 100) + '%';
 $('comparison').textContent = labels ? 'Higher / Lower compares left and right at the same height.' : 'Pressure labels hidden. Follow the direction of the airflow.';
 host.dataset.mode = mode;
}
const renderer = {
 draw(time) {
  // A late audio/seek completion cannot paint over live exploration.
  if (mode !== 'watch' || closed) return;
  const next = watchState(timeline, time, labels); draw(next);
  $('sceneHeading').textContent = titles[next.stage]; $('beatTitle').textContent = beatAt(timeline, time).title;
  $('experiment').textContent = observations[next.stage];
  for (const button of $('geoBeats').children) {
   if (button.dataset.beat === next.beatId) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
  }
 },
 isReady: () => true,
 destroy() { scene.destroy(); }
};
const audio = createPresentationAudio(timeline, clip => clip.url);
const controller = createPresentationController({renderer, audio, duration: timeline.duration, onState(playback) {
 if (closed) return;
 const playing = mode === 'watch' && playback.playing;
 $('geoPlay').setAttribute('aria-label', playing ? 'Pause narration' : 'Play narration');
 $('playLabel').textContent = playing ? 'Pause' : 'Play';
 $('geoPlayPath').setAttribute('d', playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'm8 5 11 7-11 7z');
 $('geoSeek').value = playback.time;
 $('geoClock').textContent = formatTime(playback.time) + ' / ' + formatTime(timeline.duration);
 $('geoSeek').setAttribute('aria-valuetext', formatTime(playback.time) + ' of ' + formatTime(timeline.duration));
 if (playback.error) { clearErrorOnSuccess = true; status('Narration could not play. Tap Play to retry, or use Explore. ' + playback.error.message, true); }
 else if (mode === 'watch' && playback.busy) status('Loading narration…');
 else if (mode === 'watch' && (playback.playing || clearErrorOnSuccess)) { clearErrorOnSuccess = false; status('Hindi + English · Aoede narration'); }
 host.dataset.playing = String(playing); host.dataset.playhead = String(playback.time);
}});
function run(task) {
 Promise.resolve().then(task).catch(error => {
  if (!closed && mode === 'watch' && error.name !== 'AbortError') { clearErrorOnSuccess = true; status('Narration could not play. Tap Play to retry, or use Explore. ' + error.message, true); }
 });
}
function stopExplore() { cancelAnimationFrame(exploreFrame); exploreFrame = 0; lastExploreFrame = 0; }
function animateExplore(timestamp) {
 if (closed || mode !== 'explore' || document.hidden || reducedMotion.matches) return;
 if (lastExploreFrame) exploreTime += Math.min(.1, (timestamp - lastExploreFrame) / 1000);
 lastExploreFrame = timestamp;
 draw({...state, time: exploreTime}); exploreFrame = requestAnimationFrame(animateExplore);
}
function startExplore() { stopExplore(); if (!document.hidden && !reducedMotion.matches) exploreFrame = requestAnimationFrame(animateExplore); }
function setMode(next) {
 if (next === mode) return;
 controller.pause(); stopExplore(); mode = next;
 $('watchMode').setAttribute('aria-pressed', String(mode === 'watch')); $('exploreMode').setAttribute('aria-pressed', String(mode === 'explore'));
 $('heating').disabled = mode !== 'explore'; $('resetHeating').hidden = mode !== 'explore';
 $('geoPlay').disabled = mode !== 'watch'; $('geoSeek').disabled = mode !== 'watch';
 $('modeCaption').textContent = mode === 'explore' ? 'You control the heating. Narration is paused.' : 'Continue the explanation from where you paused.';
 if (mode === 'explore') {
  exploreTime = state.time; draw({...state, time: exploreTime});
  $('sceneHeading').textContent = 'Explore the circulation'; $('beatTitle').textContent = 'What changes when you add heat?';
  $('experiment').textContent = 'Adjust heating to see an established circulation. Zero heating removes the contrast.';
  status('Explore · Change the heating to test the model.'); startExplore();
 } else { renderer.draw(controller.state.time); status('Narration paused. Tap Play to continue.'); }
}
$('watchMode').onclick = () => setMode('watch'); $('exploreMode').onclick = () => setMode('explore');
$('heating').oninput = () => {
 if (mode !== 'explore') return;
 const heating = clamp(Number($('heating').value) / 100);
 draw({...circulationState({heating, showPressureLabels: labels}), stage: 5, time: exploreTime});
};
$('resetHeating').onclick = () => { $('heating').value = 0; $('heating').dispatchEvent(new Event('input')); };
$('pressureLabels').onchange = () => { labels = $('pressureLabels').checked; draw({...state, showPressureLabels: labels}); };
$('geoPlay').onclick = () => run(() => controller.state.playing ? controller.pause() : controller.play());
$('geoReplay').onclick = () => { if (mode !== 'watch') setMode('watch'); run(() => controller.seek(0, {resume: true})); };
$('geoSeek').max = timeline.duration;
$('geoSeek').oninput = () => { if (mode === 'watch') run(() => controller.seek(Number($('geoSeek').value))); };
const shortTitles = ['Equal air', 'Heating', 'Upper flow', 'Surface flow', 'Full loop', 'Try it'];
timeline.beats.forEach((beat, index) => {
 const button = document.createElement('button'); button.dataset.beat = beat.id;
 button.innerHTML = `<span class="geo-beat-number">${index + 1}</span><span>${shortTitles[index]}</span>`;
 button.setAttribute('aria-label', 'Step ' + (index + 1) + ': ' + beat.title);
 button.onclick = () => { if (mode !== 'watch') setMode('watch'); run(() => controller.seek(beat.startSeconds, {resume: controller.state.playing})); };
 $('geoBeats').append(button);
});
for (const button of document.querySelectorAll('[data-answer]')) button.onclick = () => {
 for (const other of document.querySelectorAll('[data-answer]')) other.setAttribute('aria-pressed', String(other === button));
 $('answerFeedback').textContent = button.dataset.answer === 'no' ? 'Correct. Surface pressure depends on the mass above it. Follow the upper flow to see that mass move.' : 'Look at Step 2, then Step 4. Heating expands the column; moving air between columns changes its mass and surface pressure.';
};
document.addEventListener('visibilitychange', () => {
 if (document.hidden) { controller.pause(); stopExplore(); }
 else if (mode === 'explore') startExplore();
});
reducedMotion.addEventListener('change', () => { draw(state); if (mode === 'explore') startExplore(); });
window.addEventListener('pagehide', event => { controller.pause(); stopExplore(); if (!event.persisted) { closed = true; void controller.destroy(); } });
window.addEventListener('pageshow', event => { if (event.persisted && mode === 'explore') startExplore(); });
document.addEventListener('keydown', event => {
 if (mode !== 'watch' || /INPUT|BUTTON|A|SUMMARY|TEXTAREA|SELECT/.test(event.target.tagName)) return;
 if (event.code === 'Space') { event.preventDefault(); $('geoPlay').click(); }
});
renderer.draw(0);
$('geoClock').textContent = '0:00 / ' + formatTime(timeline.duration);
