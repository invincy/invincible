import {clamp, beatAt} from '../model.js';
export const OMEGA = 7.292115e-5;
export const FLIGHT_SECONDS = 10800;
export const INITIAL_SPEED = 20;
export function coriolisParameter(latitude, rotating = true) { return rotating ? 2 * OMEGA * Math.sin(clamp(latitude, -60, 60) * Math.PI / 180) : 0; }
// Local horizontal f-plane model: east=u/x, north=v/y. No ongoing pressure
// gradient/friction. Coriolis turns an already-moving parcel without doing work.
export function parcelAt({latitude = 30, heading = 0, rotating = true, seconds = 0, speed = INITIAL_SPEED} = {}) {
 latitude = clamp(latitude, -60, 60); heading = clamp(heading, 0, 360); seconds = clamp(seconds, 0, FLIGHT_SECONDS); speed = clamp(speed, 0, 100);
 const direction = heading * Math.PI / 180, u0 = speed * Math.sin(direction), v0 = speed * Math.cos(direction), f = coriolisParameter(latitude, rotating);
 const angle = f * seconds, cosine = Math.cos(angle), sine = Math.sin(angle);
 const u = u0 * cosine + v0 * sine, v = v0 * cosine - u0 * sine;
 const oneMinusCosine = 2 * Math.sin(angle / 2) ** 2;
 const x = Math.abs(f) < 1e-12 ? u0 * seconds : (u0 * sine + v0 * oneMinusCosine) / f;
 const y = Math.abs(f) < 1e-12 ? v0 * seconds : (v0 * sine - u0 * oneMinusCosine) / f;
 return {x, y, u, v, ax:f*v, ay:-f*u, f, speed:Math.hypot(u,v), seconds};
}
export function coriolisState({latitude = 30, heading = 0, rotating = true, progress = 0, showReference = true, time = 0, releaseAt = null} = {}) {
 latitude = clamp(latitude, -60, 60); heading = clamp(heading, 0, 360); progress = clamp(progress);
 const seconds = FLIGHT_SECONDS * progress, parcel = parcelAt({latitude, heading, rotating, seconds});
 return {latitude, heading, rotating:!!rotating, progress, showReference:!!showReference, time, releaseAt, parcel,
  hemisphere:latitude > 0 ? 'Northern Hemisphere' : latitude < 0 ? 'Southern Hemisphere' : 'Equator',
  turn:!rotating || latitude === 0 ? 'No horizontal deflection' : latitude > 0 ? 'Right of travel' : 'Left of travel'};
}
export function trajectory(state, steps = 64) {
 return Array.from({length:steps + 1}, (_, index) => parcelAt({...state, seconds:FLIGHT_SECONDS * state.progress * index / steps}));
}
export function coriolisWatchState(timeline, time, showReference = true) {
 const beat = beatAt(timeline, time), stage = timeline.beats.indexOf(beat), elapsed = Math.max(0, time - beat.startSeconds);
 const latitude = stage === 3 ? -30 : stage === 4 ? 0 : 30;
 const heading = stage === 2 ? 180 : 0;
 const rotating = stage > 0;
 // One narrated concept per separately recorded clip; animation represents a
 // time-compressed three-hour parcel flight, not word-by-word speech alignment.
 const progress = clamp(elapsed / 8);
 return {...coriolisState({latitude, heading, rotating, progress, showReference, time}), beatId:beat.id, stage};
}
