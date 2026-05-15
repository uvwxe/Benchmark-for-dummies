import type { HardwareInfo, CompositeResult } from '@core/types';
import { gameDatabase, GAME_CATEGORIES, getGameRecommendation, getGamesByCategory } from '@core/games';
import { createGameCard } from '@ui/components/game-card';
import { createSearchBar } from '@ui/components/search-bar';

export function renderGamesTab(container: HTMLElement, hw: HardwareInfo | null, composite: CompositeResult | null): void {
  container.innerHTML = '';

  const header = document.createElement('div'); header.className = 'section-header';
  const title = document.createElement('h2'); title.className = 'section-title'; title.textContent = 'Game Compatibility';
  header.appendChild(title); container.appendChild(header);

  if (!composite) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<div class="empty-state-icon">&#127918;</div><div class="empty-state-title">No benchmark results yet</div><div class="empty-state-desc">Run a benchmark first to see FPS estimates and game compatibility recommendations.</div>';
    container.appendChild(empty);
    return;
  }

  const searchBar = createSearchBar('Search games...', (q) => renderGameGrid(grid, q, activeCategory, hw!, composite!));
  searchBar.style.marginBottom = 'var(--space-6)'; container.appendChild(searchBar);

  let activeCategory = '';
  const pills = document.createElement('div'); pills.className = 'category-pills';
  const allPill = document.createElement('button'); allPill.className = 'category-pill active';
  allPill.textContent = 'All'; allPill.addEventListener('click', () => {
    activeCategory = ''; pills.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
    allPill.classList.add('active'); renderGameGrid(grid, '', activeCategory, hw!, composite!);
  });
  pills.appendChild(allPill);

  GAME_CATEGORIES.forEach(cat => {
    const pill = document.createElement('button'); pill.className = 'category-pill';
    pill.textContent = cat.label; pill.addEventListener('click', () => {
      activeCategory = cat.key; pills.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active'); renderGameGrid(grid, '', activeCategory, hw!, composite!);
    });
    pills.appendChild(pill);
  });
  container.appendChild(pills);

  const grid = document.createElement('div'); grid.className = 'grid-3';
  container.appendChild(grid);
  renderGameGrid(grid, '', '', hw, composite);
}

function renderGameGrid(grid: HTMLElement, query: string, category: string, hw: HardwareInfo, composite: CompositeResult): void {
  grid.innerHTML = '';
  const games = Object.values(gameDatabase);
  const filtered = games.filter(g => {
    if (category && g.category !== category) return false;
    if (query && !g.name.toLowerCase().includes(query.toLowerCase()) && !g.id.includes(query.toLowerCase())) return false;
    return true;
  });
  filtered.forEach((g, i) => {
    const rec = getGameRecommendation(g, composite, hw);
    const card = createGameCard(rec);
    card.classList.add('stagger-' + ((i % 6) + 1));
    grid.appendChild(card);
  });
  if (filtered.length === 0) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.innerHTML = '<div class="empty-state-title">No games found</div><div class="empty-state-desc">Try a different search or category.</div>';
    grid.appendChild(empty);
  }
}
