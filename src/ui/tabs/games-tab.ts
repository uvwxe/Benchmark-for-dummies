import type { HardwareInfo, CompositeResult } from '@core/types';
import { gameDatabase, GAME_CATEGORIES, getGameRecommendation } from '@core/games';
import { createGameCard } from '@ui/components/game-card';
import { createSearchBar } from '@ui/components/search-bar';

export function renderGamesTab(container: HTMLElement, hw: HardwareInfo | null, composite: CompositeResult | null): void {
  container.innerHTML = '';

  const hero = document.createElement('div'); hero.className = 'hero';
  const title = document.createElement('h1'); title.className = 'hero-title animate-in';
  title.textContent = 'Games';
  hero.appendChild(title);
  const sub = document.createElement('p'); sub.className = 'hero-sub animate-in';
  sub.style.animationDelay = '0.1s';
  sub.textContent = 'See how your rig runs popular titles';
  hero.appendChild(sub);
  container.appendChild(hero);

  if (!composite || !hw) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<p>Run a benchmark first to see game estimates.</p>';
    container.appendChild(empty);
    return;
  }

  const search = createSearchBar('Search games\u2026', (q) => renderGrid(grid, q, activeCat, hw, composite));
  search.el.style.marginBottom = 'var(--space-4)'; container.appendChild(search.el);

  let activeCat = '';
  const pills = document.createElement('div'); pills.className = 'category-pills';
  const all = document.createElement('button'); all.className = 'category-pill active';
  all.textContent = 'All';
  all.addEventListener('click', () => {
    activeCat = ''; pills.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
    all.classList.add('active'); renderGrid(grid, '', activeCat, hw, composite);
  });
  pills.appendChild(all);

  GAME_CATEGORIES.forEach(cat => {
    const pill = document.createElement('button'); pill.className = 'category-pill';
    pill.textContent = cat.label;
    pill.addEventListener('click', () => {
      activeCat = cat.key; pills.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active'); renderGrid(grid, '', activeCat, hw, composite);
    });
    pills.appendChild(pill);
  });
  container.appendChild(pills);

  const grid = document.createElement('div'); grid.className = 'grid-3';
  container.appendChild(grid);
  renderGrid(grid, '', '', hw, composite);
}

function renderGrid(grid: HTMLElement, query: string, cat: string, hw: HardwareInfo, composite: CompositeResult): void {
  grid.innerHTML = '';
  const games = Object.values(gameDatabase).filter(g => {
    if (cat && g.category !== cat) return false;
    if (query && !g.name.toLowerCase().includes(query.toLowerCase()) && !g.id.includes(query)) return false;
    return true;
  });
  games.forEach((g, i) => {
    const rec = getGameRecommendation(g, composite, hw);
    const card = createGameCard(rec);
    card.classList.add('stagger-' + ((i % 6) + 1));
    grid.appendChild(card);
  });
  if (games.length === 0) {
    grid.innerHTML = '<div class="empty-state"><p>No games found</p></div>';
  }
}