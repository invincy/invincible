// The single SVG scene is updated by both Watch and Explore.
const NS = 'http://www.w3.org/2000/svg';
export function mountCirculationScene(host) {
 host.innerHTML = `<svg class="circulation-scene" viewBox="0 0 960 620" role="img" aria-labelledby="sceneTitle sceneDescription">
 <title id="sceneTitle">Heating, pressure and air circulation</title>
 <desc id="sceneDescription">Two neighbouring air columns. Compare pressure horizontally at the surface and aloft. Warm-side rising air, upper return flow, cool-side descent and surface inflow make a circulation.</desc>
 <defs>
  <linearGradient id="atmosphere" x2="0" y2="1"><stop stop-color="#152c43"/><stop offset="1" stop-color="#0c1b2c"/></linearGradient>
  <linearGradient id="warmColumn" x2="0" y2="1"><stop stop-color="#f2966e" stop-opacity=".02"/><stop offset="1" stop-color="#f2966e" stop-opacity=".25"/></linearGradient>
  <linearGradient id="coolColumn" x2="0" y2="1"><stop stop-color="#69bfee" stop-opacity=".02"/><stop offset="1" stop-color="#69bfee" stop-opacity=".2"/></linearGradient>
  <linearGradient id="groundHeat"><stop stop-color="#765840"/><stop offset="1" stop-color="#e89263"/></linearGradient>
  <marker id="coolArrow" markerWidth="9" markerHeight="9" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0 6 3 0 6" fill="none" stroke="#75c5ee" stroke-width="1.4"/></marker>
  <marker id="warmArrow" markerWidth="9" markerHeight="9" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0 6 3 0 6" fill="none" stroke="#f2a581" stroke-width="1.4"/></marker>
 </defs>
 <rect x="52" y="44" width="856" height="494" rx="30" fill="url(#atmosphere)" stroke="#44617a" stroke-opacity=".35"/>
 <rect x="112" y="110" width="252" height="402" rx="20" fill="url(#coolColumn)"/>
 <rect data-warm-column x="596" y="110" width="252" height="402" rx="20" fill="url(#warmColumn)"/>
 <path d="M144 110H332" stroke="#75c5ee" stroke-opacity=".45" stroke-dasharray="4 5"/>
 <path data-column-top d="M628 110H816" stroke="#f2a581" stroke-opacity=".65" stroke-dasharray="4 5"/>
 <g class="height-guides"><path d="M84 178H876M84 450H876" stroke="#7694ae" stroke-dasharray="5 9" stroke-opacity=".38"/>
  <text x="480" y="92" text-anchor="middle">ALOFT</text><text x="480" y="505" text-anchor="middle">SURFACE</text></g>
 <g data-pressure class="pressure-labels">
  <g transform="translate(238 172)"><rect x="-110" y="-34" width="220" height="68" rx="17"/><text data-upper-cool text-anchor="middle" y="11">Equal</text></g>
  <g transform="translate(722 172)"><rect x="-110" y="-34" width="220" height="68" rx="17"/><text data-upper-warm text-anchor="middle" y="11">Equal</text></g>
  <g transform="translate(238 452)"><rect x="-110" y="-34" width="220" height="68" rx="17"/><text data-lower-cool text-anchor="middle" y="11">Equal</text></g>
  <g transform="translate(722 452)"><rect x="-110" y="-34" width="220" height="68" rx="17"/><text data-lower-warm text-anchor="middle" y="11">Equal</text></g>
 </g>
 <g class="flow-paths" fill="none" stroke-width="3.5">
  <path data-flow="aloft" d="M592 250C520 220 440 220 368 250" stroke="#f2a581" marker-end="url(#warmArrow)"/>
  <path data-flow="surface" d="M368 380C440 410 520 410 592 380" stroke="#75c5ee" marker-end="url(#coolArrow)"/>
  <path data-flow="rising" d="M788 385C842 345 842 288 788 250" stroke="#f2a581" marker-end="url(#warmArrow)"/>
  <path data-flow="sinking" d="M172 250C118 288 118 345 172 385" stroke="#75c5ee" marker-end="url(#coolArrow)"/>
 </g>
 <g data-particles></g>
 <path d="M84 530H480V562H84Z" fill="#2e5268"/><path data-ground d="M480 530H876V562H480Z" fill="url(#groundHeat)"/>
 <g class="ground-labels"><text x="250" y="601" text-anchor="middle" data-cool-label>Equal temperature</text><text x="712" y="601" text-anchor="middle" data-ground-label>Equal temperature</text></g>
 <g data-sun opacity="0"><path d="M640 526c-9-10 9-16 0-26m70 26c-9-10 9-16 0-26m70 26c-9-10 9-16 0-26" fill="none" stroke="#f2a581" stroke-width="2.5"/></g>
 </svg>`;
 const root = host.firstElementChild, $ = selector => root.querySelector(selector), paths = [...root.querySelectorAll('[data-flow]')];
 const particles = paths.map(path => Array.from({length: 7}, (_, index) => {
  const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', '3.5'); dot.setAttribute('fill', path.getAttribute('stroke'));
  $('[data-particles]').append(dot); return {dot, path, index, length: path.getTotalLength()};
 })).flat();
 function draw(state, {reducedMotion = false} = {}) {
  const p = state.derivedPressure, active = state.heating > .005;
  const name = (value, other) => Math.abs(value - other) < .02 ? 'Equal' : value > other ? 'Higher' : 'Lower';
  $('[data-upper-cool]').textContent = name(p.upper.cool, p.upper.warm);
  $('[data-upper-warm]').textContent = name(p.upper.warm, p.upper.cool);
  $('[data-lower-cool]').textContent = name(p.lower.cool, p.lower.warm);
  $('[data-lower-warm]').textContent = name(p.lower.warm, p.lower.cool);
  if (state.showPressureLabels) $('[data-pressure]').removeAttribute('style');
  else $('[data-pressure]').style.display = 'none';
  $('[data-warm-column]').setAttribute('opacity', String(.15 + .85 * state.heating));
  const top = 110 - 48 * state.heating;
  $('[data-warm-column]').setAttribute('y', top);
  $('[data-warm-column]').setAttribute('height', 512 - top);
  $('[data-column-top]').setAttribute('d', `M628 ${top}H816`);
  $('[data-ground]').setAttribute('opacity', String(.25 + .75 * state.heating));
  $('[data-sun]').setAttribute('opacity', String(state.heating));
  $('[data-ground-label]').textContent = active ? 'Warmer ground' : 'Equal temperature';
  $('[data-cool-label]').textContent = active ? 'Cooler ground' : 'Equal temperature';
  const strengths = {...state.airflow, sinking: state.airflow.surface};
  const introduced = {rising: 1, aloft: 2, surface: 3, sinking: 4};
  for (const key of Object.keys(strengths)) if (state.stage < introduced[key]) strengths[key] = 0;
  for (const path of paths) path.setAttribute('opacity', strengths[path.dataset.flow] > .005 ? String(.35 + .65 * strengths[path.dataset.flow]) : '0');
  for (const {dot, path, index, length} of particles) {
   const strength = strengths[path.dataset.flow];
   const fraction = (index / 7 + (reducedMotion ? 0 : state.time * .12 * strength)) % 1;
   const point = path.getPointAtLength(fraction * length);
   dot.setAttribute('cx', point.x); dot.setAttribute('cy', point.y); dot.setAttribute('opacity', strength > .005 ? '.85' : '0');
  }
  root.dataset.heating = state.heating.toFixed(4); root.dataset.surfaceFlow = state.airflow.surface.toFixed(4);
  root.dataset.aloftFlow = state.airflow.aloft.toFixed(4); root.dataset.time = state.time.toFixed(4);
 }
 return {draw, root, destroy() { host.replaceChildren(); }};
}
