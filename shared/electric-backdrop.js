// Ring and trace endpoints share viewport coordinates at every aspect ratio.
export function electricBackdropGeometry(width, height) {
  const cx = width / 2, cy = height / 2, radius = Math.min(Math.min(width, height) * .2914, 319.6);
  const angles = width >= height ? [215, 145, -35, 35] : [235, 305, 125, 55];
  const endpoints = angles.map(angle => ({x: cx + radius * Math.cos(angle * Math.PI / 180), y: cy + radius * Math.sin(angle * Math.PI / 180)}));
  const n = value => Number(value.toFixed(2));
  const paths = endpoints.map((end, index) => {
    const {x, y} = end;
    if (width >= height) {
      const left = index < 2, edge = left ? 0 : width, direction = left ? -1 : 1;
      const elbow = x + direction * Math.min(width * .075, 110);
      const row = y + (index % 2 ? 1 : -1) * Math.min(height * .07, 60);
      return `M${edge} ${n(row)}H${n(elbow + direction * 44)}L${n(elbow)} ${n(y)}H${n(x)}`;
    }
    const top = index < 2, edge = top ? 0 : height, direction = top ? -1 : 1;
    const elbow = y + direction * Math.min(height * .1, 90);
    const column = x + (index % 2 ? 1 : -1) * Math.min(width * .09, 44);
    return `M${n(column)} ${edge}V${n(elbow + direction * 28)}L${n(x)} ${n(elbow)}V${n(y)}`;
  });
  return {cx, cy, radius, endpoints, paths};
}

export function mountElectricBackdrop(host) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true'); svg.classList.add('electric-backdrop-art');
  const paths = document.createElementNS(ns, 'path'); paths.classList.add('circuit-traces');
  const particles = document.createElementNS(ns, 'path'); particles.classList.add('circuit-particles');
  const track = document.createElementNS(ns, 'circle'); track.classList.add('electric-ring-track');
  const halo = document.createElementNS(ns, 'circle'); halo.classList.add('electric-ring');
  halo.setAttribute('pathLength', '100'); halo.setAttribute('stroke-dasharray', '13 10 6 10 17 12 13 19');
  svg.append(paths, particles, track, halo); host.replaceChildren(svg);
  const render = () => {
    const {width, height} = host.getBoundingClientRect();
    if (!width || !height) return;
    const geometry = electricBackdropGeometry(width, height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    paths.setAttribute('d', geometry.paths.join('')); particles.setAttribute('d', geometry.paths.join(''));
    for (const circle of [track, halo]) for (const [key,value] of Object.entries({cx:geometry.cx, cy:geometry.cy, r:geometry.radius})) circle.setAttribute(key, value);
  };
  const observer = new ResizeObserver(render); observer.observe(host); render();
  return () => observer.disconnect();
}
