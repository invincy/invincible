import {readVisualTheme, readBackdropMotion} from './visual-theme.js';
import {mountElectricBackdrop} from './electric-backdrop.js';

export function mountPageChrome(base) {
  const root = document.documentElement;
  const body = document.body;
  if (body.classList.contains('journal-page') || root.matches('.ai-voiceover-embed,.project-voiceover-embed')) return;
  const syncTheme = () => {
    root.dataset.visualTheme = readVisualTheme();
    root.dataset.backdropMotion = readBackdropMotion();
  };
  syncTheme();
  window.addEventListener('storage', syncTheme);
  window.addEventListener('pageshow', syncTheme);
  window.addEventListener('invincible-theme-change', syncTheme);
  const visibility = () => root.classList.toggle('backdrop-paused', document.hidden);
  visibility(); document.addEventListener('visibilitychange', visibility);
  for (const href of ['shared/dashboard-backdrop.css?v=5','shared/page-chrome.css?v=2','shared/workspace-polish.css?v=1']) {
    if (!document.querySelector('link[href$="'+href+'"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = base + href;
      document.head.append(link);
    }
  }
  if (!body.querySelector(':scope > .dashboard-backdrop')) {
    const backdrop = document.createElement('div');
    backdrop.className = 'dashboard-backdrop';
    backdrop.style.position = 'fixed';
    backdrop.style.pointerEvents = 'none';
    backdrop.style.zIndex = '-1';
    backdrop.setAttribute('aria-hidden', 'true');
    body.prepend(backdrop);
  }
  const disposeBackdrop = mountElectricBackdrop(body.querySelector(':scope > .dashboard-backdrop'));
  root.classList.add('invincible-page-chrome');
  return () => {
    window.removeEventListener('storage', syncTheme);
    window.removeEventListener('pageshow', syncTheme);
    window.removeEventListener('invincible-theme-change', syncTheme);
    document.removeEventListener('visibilitychange', visibility);
    disposeBackdrop();
  };
}
