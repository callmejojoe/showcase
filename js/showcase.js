/* showcase.js — generic collapsible category component
 *
 * Config-driven: takes { label, count, items, renderItem } per category.
 * Multiple categories can be open simultaneously (not accordion-exclusive).
 * Wired into state.js via category:toggled events.
 */

import { emit } from './state.js';
import { parseVideos } from './video-parser.js';
import { fetchRepos } from './github.js';

/**
 * Render a collapsible category into a container.
 * @param {HTMLElement} container
 * @param {{ label: string, count: number, items: Array, renderItem: function, isOpen: boolean }} config
 */
function createCategory(container, { label, count, items, renderItem, isOpen = false }) {
  const section = document.createElement('div');
  section.className = 'category';

  /* header */
  const header = document.createElement('div');
  header.className = 'category-header';
  header.innerHTML = `
    <span class="t-heading">${label} <span class="category-count t-micro">(${count})</span></span>
    <span class="toggle-icon">+</span>
  `;

  /* body */
  const body = document.createElement('div');
  body.className = 'category-body';

  const grid = document.createElement('div');
  grid.className = 'grid-3';
  grid.style.padding = '1.5rem 0';

  items.forEach(item => {
    const card = renderItem(item);
    if (card) grid.appendChild(card);
  });

  body.appendChild(grid);
  section.appendChild(header);
  section.appendChild(body);
  container.appendChild(section);

  /* Set initial open state */
  if (isOpen) {
    header.classList.add('open');
    body.classList.add('open');
  }

  /* toggle */
  header.addEventListener('click', () => {
    const open = header.classList.toggle('open');
    body.classList.toggle('open', open);
    emit('category:toggled', { category: label, open });
  });
}

/* --- Card renderers --------------------------------------- */

function renderVideoCard(item) {
  const card = document.createElement('div');
  card.className = 'work-card';

  card.innerHTML = `
    <div class="video-embed">
      <iframe src="https://www.youtube.com/embed/${item.youtube_id}"
              allowfullscreen
              loading="lazy"
              title="${item.title}"></iframe>
    </div>
  `;
  return card;
}

function renderRepoCard(repo) {
  const card = document.createElement('a');
  card.className = 'work-card';
  card.href = repo.url;
  card.target = '_blank';
  card.rel = 'noopener';

  card.innerHTML = `
    <div class="card-info" style="padding:1.2rem 1rem;">
      <p class="t-body" style="margin-bottom:0.4rem;">${repo.name}</p>
      <p class="t-small" style="color:var(--ink-muted);margin-bottom:0.8rem;">
        ${repo.description || '<em>No description</em>'}
      </p>
      <div class="repo-meta t-micro">
        ${repo.language ? `<span>${repo.language}</span>` : ''}
        <span>★ ${repo.stars}</span>
      </div>
    </div>
  `;
  return card;
}

/* --- Init ------------------------------------------------- */

export async function initShowcase() {
  const container = document.getElementById('work');
  if (!container) return;

  /* Video entries */
  const videos = await parseVideos();
  const videosByCategory = {};
  videos.forEach(v => {
    (videosByCategory[v.category] ||= []).push(v);
  });

  let isFirstCategory = true;
  for (const [cat, items] of Object.entries(videosByCategory)) {
    createCategory(container, {
      label: cat,
      count: items.length,
      items,
      renderItem: renderVideoCard,
      // isOpen: isFirstCategory, // Open the first category by default
    });
    isFirstCategory = false;
  }

  /* GitHub repos */
  const repos = await fetchRepos();
  if (repos.length > 0) {
    createCategory(container, {
      label: 'GitHub',
      count: repos.length,
      items: repos,
      renderItem: renderRepoCard,
      isOpen: true,
    });
  }
}
