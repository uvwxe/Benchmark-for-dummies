import type { HardwareInfo } from '@core/types';
import { createStat } from '@ui/components/metric-card';

export function renderSystemTab(container: HTMLElement, hw: HardwareInfo): void {
  container.innerHTML = '';

  const hero = document.createElement('div'); hero.className = 'hero';
  const title = document.createElement('h1'); title.className = 'hero-title animate-in';
  title.textContent = hw.gpu;
  const sub = document.createElement('p'); hero.className = 'hero-sub animate-in';
  sub.style.animationDelay = '0.1s';
  sub.textContent = hw.cpu + ' — ' + hw.cores + ' threads';
  hero.appendChild(title);
  hero.appendChild(sub);
  container.appendChild(hero);

  const grid = document.createElement('div'); grid.className = 'grid-2';
  const items = [
    { label: 'RAM', value: String(hw.ram), unit: 'GB', bar: hw.ram / 64, accent: 'purple' },
    { label: 'Threads', value: String(hw.cores), accent: 'blue' },
    { label: 'GPU Tier', value: 'Tier ' + hw.gpuTier, unit: hw.gpuType, accent: 'teal' },
    { label: 'Display', value: hw.screenWidth + '\u00D7' + hw.screenHeight, accent: 'amber' },
  ];
  items.forEach((item, i) => {
    const s = createStat(item);
    s.classList.add('stagger-' + (i + 1));
    grid.appendChild(s);
  });
  container.appendChild(grid);

  if (hw.renderer) {
    const info = document.createElement('div');
    info.style.cssText = 'margin-top:var(--space-4);padding:var(--space-3) var(--space-5);background:var(--bg-secondary);border-radius:var(--radius-lg);font-size:12px;color:var(--text-secondary)';
    info.textContent = (hw.isMobile ? 'Mobile' : 'Desktop') + ' | ' + hw.renderer;
    container.appendChild(info);
  }
}