import type { GameRecommendation } from '@core/types';

export function createGameCard(rec: GameRecommendation): HTMLElement {
  const card = document.createElement('div');
  card.className = 'game-card animate-in' + (rec.canRun ? '' : ' game-card-cant-run');

  const cat = document.createElement('div');
  cat.className = 'game-card-cat';
  cat.textContent = rec.game.category;

  const name = document.createElement('div');
  name.className = 'game-card-name';
  name.textContent = rec.game.name;

  const fps = document.createElement('div');
  fps.className = 'game-card-fps';
  fps.textContent = '~' + rec.estimatedFps + ' FPS';

  const settings = document.createElement('span');
  settings.className = 'game-card-settings setting-' + rec.settings.toLowerCase();
  settings.textContent = rec.settings;

  const desc = document.createElement('div');
  desc.className = 'game-card-desc';
  desc.textContent = rec.details;

  card.appendChild(cat);
  card.appendChild(name);
  card.appendChild(fps);
  card.appendChild(settings);
  card.appendChild(desc);

  return card;
}