export const VISUAL_THEME_KEY = 'invincible-visual-theme';
export const MOTION_KEY = 'invincible-electric-motion';
export const DEFAULT_VISUAL_THEME = 'three';
export const visualThemes = {one: 'Golden Orbit', two: 'Emerald Forest', three: 'Electric Blue'};
let sessionTheme = DEFAULT_VISUAL_THEME, sessionMotion = 'subtle';

export function readVisualTheme(storage) {
  try { const value = (storage || globalThis.localStorage).getItem(VISUAL_THEME_KEY); return Object.hasOwn(visualThemes, value) ? value : DEFAULT_VISUAL_THEME; }
  catch { return sessionTheme; }
}
export function readBackdropMotion(storage) {
  try { const value = (storage || globalThis.localStorage).getItem(MOTION_KEY); return ['off', 'subtle', 'full'].includes(value) ? value : 'subtle'; }
  catch { return sessionMotion; }
}
export function chooseVisualTheme(theme) {
  if (!Object.hasOwn(visualThemes, theme)) return;
  sessionTheme = theme;
  try { localStorage.setItem(VISUAL_THEME_KEY, theme); } catch {}
  document.documentElement.dataset.visualTheme = theme;
  window.dispatchEvent(new CustomEvent('invincible-theme-change', {detail: {theme}}));
}
export function chooseBackdropMotion(motion) {
  if (!['off', 'subtle', 'full'].includes(motion)) return;
  sessionMotion = motion;
  try { localStorage.setItem(MOTION_KEY, motion); } catch {}
  document.documentElement.dataset.backdropMotion = motion;
  window.dispatchEvent(new CustomEvent('invincible-theme-change', {detail: {motion}}));
}
