// Seconds in the released MP3s. Imported previews use the same relative cue positions.
const durations = [10.06, 8.57, 12.05, 12.79, 11.81, 17.11, 14.74];
const clamp = n => Math.max(0, Math.min(1, n));
const ramp = (t, start, end) => clamp((t - start) / (end - start));

export function directScene(scene, index, {active, goalCount, showGoal, showCredit, language='hi'}) {
  const stage = scene.closest('.stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => scene.querySelector(selector);
  const all = selector => [...scene.querySelectorAll(selector)];
  const controls = [
    ['.opening-story span', '.opening-end'], ['.panel', '.goal'],
    ['.panel', '.metric', '.note:last-child'], ['.time-unit', '.metric'],
    ['.choice', '.note:last-child'], ['.metric', '.draw-panel'], ['.metric', '.summary-line', '.disclaimer', '.official']
  ][index].flatMap(all);
  const rings = () => all('.ring');
  let lastGoal = -1;
  let lastCredit = 0;
  let lastFrame = -1;
  function cue(el, t, start, end) {
    if (!el) return;
    el.classList.add('spoken-cue');
    // A moving highlight leaves controls legible and operable throughout.
    const amount = Math.min(ramp(t,start-.22,start+.12), 1-ramp(t,end,end+.45));
    el.style.setProperty('--accent', amount.toFixed(3));
  }
  return fraction => {
    if (!active()) return;
    const gu=language==='gu';
    const time = (gu? [11.286,1,3.846,7.186,7.587,8.001,8.405][index] : durations[index]) * fraction;
    const frame = Math.floor(time * 30);
    if (frame === lastFrame) return;
    lastFrame = frame;
    stage.classList.add('directed');
    const css = (name,value) => scene.style.setProperty(name,value.toFixed(4));
    css('--journey',fraction);
    const build = (gu?[0,0,0,0,3.06,0,0]:[5.82,0,0,.35,3.45,0,0])[index];
    const full = (gu?[1,1,1,1.46,5.14,2.06,1.76]:[8.65,1,1,4.78,8.79,4.5,1])[index];
    if (index===5 && showGoal && goalCount) {
      const start=gu?6.4:13.02,end=gu?7.92:16.8;const goal = goalCount < 2 || time < start ? 0 : Math.min(goalCount-1, 1+Math.floor(ramp(time,start,end)*(goalCount-1)));
      if (goal !== lastGoal) {lastGoal=goal;showGoal(goal);}
    }
    if (showCredit) {
      const credit=Math.min(5,1+Math.floor(ramp(time,.3,4.48)*5));
      if (credit!==lastCredit) {lastCredit=credit; showCredit(credit);}
    }
    const layers = rings();
    const drawStart = index===5 && goalCount ? (lastGoal<=0 ? (gu?2.42:4.49) : (gu?6.4:13.02)+(lastGoal-1)*(gu?1.52:3.78)/Math.max(1,goalCount-1)) : 0;
    layers.forEach((layer,i) => {
      const place = ramp(time,build+(full-build)*i/layers.length,build+(full-build)*(i+1)/layers.length);
      const removal = layer.classList.contains('withdrawn') ? Number(layer.dataset.withdrawal)*ramp(time,drawStart,drawStart+Math.min(1,7/goalCount)) : 0;
      layer.style.setProperty('--lift', (reduced.matches?0:-17*(1-place))+'px');
      layer.style.setProperty('--draw-x', (reduced.matches?0:48*removal)+'px');
      layer.style.setProperty('--visibility', ((.12+.88*place)*(1-.9*removal)).toFixed(3));
    });
    if (index===0) [1.7,2.52,3.82,4.6,5.82].forEach((s,i)=>cue(controls[i],time,s,i===4?9.9:s+1));
    if (index===1) [0,3.76,4.16,4.64,5.52,5.8].forEach((s,i)=>cue(controls[i],time,s,i===0?3.45:s+.65));
    if (index===2) [0,4.74,5.88,8].forEach((s,i)=>cue(controls[i],time,s,[3.55,7.8,7.8,12][i]));
    if (gu && index===3) {css('--pay',ramp(time,.44,1.46));css('--wait',ramp(time,1.96,2.82));[0,0,1.96,6.24].forEach((v,i)=>cue(controls[i],time,v,v+1.5));}
    else if (index===3) {
      css('--pay',ramp(time,0,4.78)); css('--wait',ramp(time,5.11,6.84));
      [0,2,5.11,8.65,0,2.28,10.04,8.65].forEach((s,i)=>cue(controls[i],time,s,s+2.3));
    }
    if (gu && index===4) {cue(controls[0],time,0,2.6);cue(controls[1],time,3.06,7.5);css('--payout',ramp(time,0,2.6));css('--credits',ramp(time,3.06,7.5));}
    else if (index===4) {
      cue(controls[0],time,1.15,3.2);cue(controls[1],time,3.45,8.5);cue(controls[2],time,8.8,11.7);
      css('--payout',ramp(time,1.15,3.2)); css('--credits',ramp(time,3.45,8.8));
    }
    if (gu && index===5) {cue(controls[0],time,1.02,2.42);cue(controls[1],time,2.42,6.08);cue(controls[2],time,6.4,7.92);cue(one('.draw-panel'),time,2.42,6.08);}
    else if (index===5) {
      cue(controls[0],time,0,4.5);cue(controls[1],time,4.5,10.8);
      cue(controls[2],time,10.8,14);cue(one('.draw-panel'),time,13.5,17);
    }
    if (index===6) {
      all('.metric').forEach((el,i)=>cue(el,time,.65+i*.75,2+i*.75));
      const rows=all('.summary-line');
      rows.forEach((el,i)=>cue(el,time,4+i*3/rows.length,4+(i+1)*3/rows.length));
      cue(one('.disclaimer'),time,gu?2.18:6.7,gu?5.68:10.33);cue(one('.official'),time,gu?6.56:10.34,gu?8.3:14.68);
    }
  };
}
