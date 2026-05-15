import { tierColor, tierLabel } from '@core/types';

export function createScoreRing(score: number, maxScore: number, label: string, tier?: string): HTMLElement {
  const container = document.createElement('div'); container.className = 'score-ring-container animate-in';
  const wrap = document.createElement('div'); wrap.className = 'score-ring-wrap';

  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, score / maxScore);
  const offset = circumference * (1 - pct);
  const color = tier ? tierColor(tier as any) : '#3fb950';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('score-ring-svg'); svg.setAttribute('viewBox', '0 0 180 180');

  const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  bgCircle.classList.add('score-ring-bg');
  bgCircle.setAttribute('cx', '90'); bgCircle.setAttribute('cy', '90'); bgCircle.setAttribute('r', String(radius));

  const fillCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  fillCircle.classList.add('score-ring-fill');
  fillCircle.setAttribute('cx', '90'); fillCircle.setAttribute('cy', '90'); fillCircle.setAttribute('r', String(radius));
  fillCircle.setAttribute('stroke-dasharray', String(circumference));
  fillCircle.setAttribute('stroke-dashoffset', String(circumference));
  fillCircle.setAttribute('stroke', color);
  fillCircle.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)';

  svg.appendChild(bgCircle); svg.appendChild(fillCircle);

  const center = document.createElement('div'); center.className = 'score-ring-center';
  const value = document.createElement('span'); value.className = 'score-ring-value'; value.textContent = String(score);
  const lbl = document.createElement('div'); value.className = 'score-ring-label'; lbl.textContent = label;
  center.appendChild(value); center.appendChild(lbl);

  wrap.appendChild(svg); wrap.appendChild(center);
  container.appendChild(wrap);

  if (tier) {
    const badge = document.createElement('span'); badge.className = 'tier-badge'; badge.dataset.tier = tier;
    badge.textContent = tierLabel(tier as any); container.appendChild(badge);
  }

  requestAnimationFrame(() => { fillCircle.setAttribute('stroke-dashoffset', String(offset)); });
  return container;
}
