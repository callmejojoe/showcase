/* nav.js — shared navigation renderer and utilities (mobile menu, theme toggle)
 *
 * Handles:
 *   - Rendering .site-nav markup with per-page options (active link, basePath)
 *   - Dropdown menu toggle for mobile
 *   - Theme switcher integration
 *   - Nav transparency on scroll
 */

import { toggleTheme, getTheme } from './theme.js';

const sunIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;

const moonIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

const softIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`;

const chevronIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

/**
 * Render the shared navigation bar into `.site-nav` and wire interactions.
 * @param {Object} [options]
 * @param {string} [options.active=''] - Active nav item id ('work', 'blog', 'contact').
 * @param {string} [options.basePath=''] - Prefix to reach site root ('' or '../').
 */
export function initNav({ active = '', basePath = '' } = {}) {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;

  renderNav(nav, { active, basePath });

  const trigger = nav.querySelector('.nav-dropdown-trigger');
  const menu = nav.querySelector('.nav-dropdown-menu');
  const themeToggles = nav.querySelectorAll('.theme-toggle');

  if (trigger && menu) {
    /* Toggle menu on click */
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('visible');
    });

    /* Close menu when clicking outside */
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && e.target !== trigger) {
        menu.classList.remove('visible');
      }
    });
  }

  /* Theme toggle */
  themeToggles.forEach(toggle => {
    updateThemeIcon(toggle);
    toggle.addEventListener('click', () => {
      toggleTheme();
      themeToggles.forEach(t => updateThemeIcon(t));
    });
  });

  /* Nav transparency on scroll */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
      ticking = false;
    });
  }, { passive: true });
}

function renderNav(nav, { active, basePath }) {
  const homeHref = basePath ? `${basePath}index.html` : '/';
  const links = [
    { id: 'store', label: 'Store', href: "https://cx86store.netlify.app/" },
    { id: 'work', label: 'Work', href: basePath ? `${basePath}index.html#work` : '#work' },
    { id: 'blog', label: 'Blog', href: `${basePath}pages/blog.html` },
    { id: 'contact', label: 'Contact', href: `${basePath}pages/contact.html` },
  ];

  const renderLinks = (markActive) => links
    .map(({ id, label, href }) => {
      const cls = markActive && active === id ? ' class="active"' : '';
      return `<a href="${href}"${cls}>${label}</a>`;
    })
    .join('\n        ');

  nav.innerHTML = `
    <div class="container nav-inner">
      <a href="${homeHref}" class="nav-logo t-heading">
        <img src="${basePath}assets/icons/myOCfullbody(cropped-bummer).png" alt="Logo/go to home" width="50" height="50">
      </a>
      <div class="nav-pills t-small">
        ${renderLinks(true)}
        <button class="theme-toggle theme-toggle-desktop" aria-label="Toggle theme">
          <span class="theme-toggle-icon"></span>
        </button>
      </div>
      <button class="nav-dropdown-trigger t-small" aria-label="Menu">${chevronIcon}</button>
      <div class="nav-dropdown-menu">
        ${renderLinks(false)}
        <hr class="rule" style="margin:0.5rem 0;">
        <button class="theme-toggle">
          <span class="theme-toggle-icon"></span>
          <span class="t-small">Theme</span>
        </button>
      </div>
    </div>
  `;
}

function updateThemeIcon(el) {
  const icon = el.querySelector('.theme-toggle-icon');
  if (!icon) return;
  const theme = getTheme();
  if (theme === 'dark') {
    icon.innerHTML = sunIcon;
  } else if (theme === 'neumorphism') {
    icon.innerHTML = softIcon;
  } else {
    icon.innerHTML = moonIcon;
  }
  el.setAttribute('title', `Theme: ${theme} (click to switch)`);
}
