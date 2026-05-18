import { tierLabel } from '@core/types';

export function createScoreDisplay(score: number, _max: number, label: string, tier?: string): HTMLElement {
  const container = document.createElement('div');
  container.className = 'score-display';

  const number = document.createElement('div');
  number.className = 'score-number';
  number.textContent = '0';

  const lbl = document.createElement('div');
  lbl.className = 'score-label';
  lbl.textContent = label;

  container.appendChild(number);
  container.appendChild(lbl);

  if (tier) {
    const badge = document.createElement('div');
    badge.className = 'score-badge';
    badge.dataset.tier = tier;
    badge.textContent = tierLabel(tier as any);
    container.appendChild(badge);
  }

  animateCount(number, 0, score, 1400);
  return container;
}

function animateCount(el: HTMLElement, from: number, to: number, duration: number): void {
  const start = performance.now();
  function tick(now: number) {
    const p = Math.min(1, (now - start) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(from + (to - from) * e));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}