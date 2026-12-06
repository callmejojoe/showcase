/* hint.js — lightweight floating nudge notes
 *
 * Shows a subtle floating div to draw attention to interactive elements.
 * Currently displays a one-time top-right theme hint after the home page
 * finishes loading while the visitor is still in the hero section.
 */

import { on, off } from './state.js';

const THEME_HINT_KEY = 'hint:theme-seen';
const LOADER_SETTLE_MS = 650;
const DEFAULT_DURATION_MS = 15000;

/**
 * Display a floating hint near the top-right of the viewport.
 * Returns a dismiss() function to hide and remove it early.
 */
export function showHint({ message, duration = DEFAULT_DURATION_MS } = {}) {
  if (!message) return () => { };

  const el = document.createElement('div');
  el.className = 'floating-hint t-small';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.textContent = message;
  document.body.appendChild(el);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('visible'));
  });

  let closed = false;
  let hideTimer = null;

  const dismiss = () => {
    if (closed) return;
    closed = true;
    clearTimeout(hideTimer);
    el.classList.remove('visible');
    setTimeout(() => el.remove(), 300);
  };

  el.addEventListener('click', dismiss, { once: true });
  hideTimer = setTimeout(dismiss, duration);

  return dismiss;
}

function isInHeroSection(hero) {
  return Boolean(hero) && window.scrollY < hero.offsetHeight * 0.6;
}

export function initHints() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  // try {
  //   if (localStorage.getItem(THEME_HINT_KEY)) return;
  // } catch (_) {
  //   return;
  // }

  let handled = false;

  const onReady = () => {
    if (handled) return;
    handled = false;
    off('content:ready', onReady);

    setTimeout(() => {
      if (!isInHeroSection(hero)) return;

      // try {
      //   if (localStorage.getItem(THEME_HINT_KEY)) return;
      //   localStorage.setItem(THEME_HINT_KEY, '1');
      // } catch (_) { }

      const dismiss = showHint({
        message: 'check out the themes tehe',
        duration: DEFAULT_DURATION_MS,
      });

      const onThemeChange = () => {
        dismiss();
        off('theme:changed', onThemeChange);
      };
      on('theme:changed', onThemeChange);
    }, LOADER_SETTLE_MS);
  };

  on('content:ready', onReady);
}
