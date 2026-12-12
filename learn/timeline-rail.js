// Year nodes are navigation objects; their order follows the narrated journey.
export function mountTimelineRail(root, {onSelect}) {
 let stops = [], active = '', start = null, dragged = false, suppressClick = false;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 root.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  start = {x: event.clientX, scroll: root.scrollLeft, pointer: event.pointerId}; dragged = false;
 });
 root.addEventListener('pointermove', event => {
  if (!start) return;
  const dx = event.clientX - start.x;
  if (Math.abs(dx) > 5 && !dragged) { dragged = true; root.setPointerCapture(event.pointerId); root.classList.add('dragging'); }
  if (dragged) { event.preventDefault(); root.scrollLeft = start.scroll - dx; }
 });
 root.addEventListener('pointerup', () => { suppressClick = dragged; start = null; dragged = false; root.classList.remove('dragging'); });
 root.addEventListener('pointercancel', () => { start = null; dragged = false; suppressClick = false; root.classList.remove('dragging'); });
 root.addEventListener('click', event => {
  if (suppressClick) { suppressClick = false; event.preventDefault(); return; }
  const button = event.target.closest('[data-scene]');
  if (button && !button.disabled) onSelect(stops.find(stop => stop.sceneId === button.dataset.scene));
 });
 root.addEventListener('keydown', event => {
  const buttons = [...root.children], index = buttons.indexOf(event.target); if (index < 0) return;
  const at = event.key === 'ArrowRight' ? Math.min(buttons.length - 1, index + 1) : event.key === 'ArrowLeft' ? Math.max(0, index - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : -1;
  if (at >= 0) { event.preventDefault(); buttons[at].focus({preventScroll: true}); buttons[at].click(); }
 });
 return {
  setStops(items, enabled) {
   stops = items; active = '';
   root.replaceChildren(...stops.map(stop => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'timeline-stop'; button.dataset.scene = stop.sceneId; button.disabled = !enabled;
    button.setAttribute('aria-label', `${stop.label}, ${stop.date}`); button.title = `${stop.date} · ${stop.label}`;
    const year = document.createElement('span'); year.className = 'year';
    const range = stop.date.match(/^(.+?)([–—].*)$/); year.textContent = range ? range[1] : stop.date;
    if (range) { const end = document.createElement('span'); end.className = 'range-end'; end.textContent = range[2]; year.append(end); }
    const dot = document.createElement('span'); dot.className = 'year-dot'; dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span'); label.className = 'beat'; label.textContent = stop.label; label.setAttribute('aria-hidden', 'true');
    button.append(year, dot, label); return button;
   }));
  },
  update(id) {
   if (active === id) return;
   active = id; let current;
   for (const button of root.children) { const selected = button.dataset.scene === id; button.setAttribute('aria-current', selected ? 'step' : 'false'); if (selected) current = button; }
   if (current && !dragged) root.scrollTo({left: current.offsetLeft - root.clientWidth / 2 + current.offsetWidth / 2, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
 };
}
