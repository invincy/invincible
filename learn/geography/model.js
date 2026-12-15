// A hydrostatic two-column teaching model, not a numerical weather forecast.
// Equal-height pressure differences come from temperature AND column mass.
const R = 287.05, G = 9.80665, BASE_T = 288.15, BASE_P = 1013.25;
export function clamp(value, low = 0, high = 1) {
 const n = Number(value); return Number.isFinite(n) ? Math.max(low, Math.min(high, n)) : low;
}
export function circulationState({heating = 0, redistribution = 1, showPressureLabels = true} = {}) {
 heating = clamp(heating); redistribution = clamp(redistribution);
 const coolK = BASE_T, warmK = BASE_T + 20 * heating;
 const coolScale = R * coolK / G / 1000, warmScale = R * warmK / G / 1000;
 // Transfer equal column mass between equal-area columns, conserving total mass.
 // At full redistribution the pressure contrast reverses near 1.5 km.
 const ratio = Math.exp(1.5 * (1 / coolScale - 1 / warmScale));
 const transfer = (ratio - 1) / (ratio + 1) * redistribution;
 const coolSurface = BASE_P * (1 + transfer), warmSurface = BASE_P * (1 - transfer);
 const at = height => ({cool: coolSurface * Math.exp(-height / coolScale), warm: warmSurface * Math.exp(-height / warmScale)});
 const lower = at(0), upper = at(3);
 return {heating, redistribution, showPressureLabels: !!showPressureLabels,
  temperature: {cool: coolK - 273.15, warm: warmK - 273.15},
  derivedPressure: {lower, upper},
  airflow: {surface: clamp((lower.cool - lower.warm) / 12), aloft: clamp((upper.warm - upper.cool) / 12), rising: heating},
  pressureAt: height => at(clamp(height, 0, 15))};
}
export function lessonTimeline(recordings) {
 if (!Array.isArray(recordings) || !recordings.length) throw Error('Measured narration is required.');
 let start = 0;
 const ids = new Set();
 const beats = recordings.map(recording => {
  if (!recording.id || !Number.isFinite(recording.durationSeconds) || recording.durationSeconds <= 0) throw Error('A measured narration duration is missing.');
  if (ids.has(recording.id)) throw Error('Narration beat IDs must be unique.');
  ids.add(recording.id);
  const beat = {...recording, startSeconds: start}; start += recording.durationSeconds; return beat;
 });
 return {beats, duration: start, audioClips: beats.map(beat => ({id: beat.id, name: beat.title, role: 'voiceover', url: beat.url,
  startSeconds: beat.startSeconds, durationSeconds: beat.durationSeconds, sourceDurationSeconds: beat.durationSeconds + (beat.trimStart||0),
  trimStart: beat.trimStart||0, loop: false, gain: 1, fadeInSeconds: 0, fadeOutSeconds: 0}))};
}
export function beatAt(timeline, time) {
 return timeline.beats.filter(beat => beat.startSeconds <= time + 1e-6).at(-1) || timeline.beats[0];
}
export function watchState(timeline, time, showPressureLabels = true) {
 const beat = beatAt(timeline, time), index = timeline.beats.indexOf(beat);
 // One visual anchor per separately recorded passage. These are conceptual
 // clip boundaries, never fabricated word/phrase alignment or character timing.
 const elapsed = Math.max(0, time - beat.startSeconds);
 const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
 const u = elapsed / beat.durationSeconds;
 const heating = beat.id === 'river' ? 0 : beat.id === 'rise' ? .8 * ease((u-.15)/.45) : .8;
 // Heating expands the column. Surface pressure changes only after outflow.
 const redistribution = beat.id === 'river' ? 0 : beat.id === 'rise' ? ease((u-.72)/.17) : 1;
 return {...circulationState({heating, redistribution, showPressureLabels}), beatId: beat.id,
  stage: index, time: clamp(time, 0, timeline.duration)};
}

