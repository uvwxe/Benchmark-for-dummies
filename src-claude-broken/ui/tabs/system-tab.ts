import type { HardwareInfo } from '@core/types';
import { tierLabel } from '@core/types';
import { createMetricCard } from '@ui/components/metric-card';

export function renderSystemTab(container: HTMLElement, hw: HardwareInfo): void {
  container.innerHTML = '';
  const header = document.createElement('div'); header.className = 'section-header';
  const title = document.createElement('h2'); title.className = 'section-title'; title.textContent = 'System Hardware';
  header.appendChild(title);
  container.appendChild(header);

  const subtitle = document.createElement('p'); subtitle.className = 'section-subtitle';
  subtitle.textContent = 'Detected hardware configuration for this device';
  container.appendChild(subtitle);

  const grid = document.createElement('div'); grid.className = 'grid-2';

  const items: Array<{ label: string; value: string; unit?: string; bar?: number; accent?: string }> = [
    { label: 'CPU', value: hw.cpu, accent: 'blue' },
    { label: 'GPU', value: hw.gpu, accent: 'teal' },
    { label: 'RAM', value: hw.ram + ' GB', bar: hw.ram / 64, accent: 'purple' },
    { label: 'Cores', value: String(hw.cores), unit: 'threads', accent: 'blue' },
    { label: 'GPU Tier', value: 'Tier ' + hw.gpuTier + ' — ' + (hw.gpuTier >= 4 ? 'Discrete' : 'Integrated'), accent: 'teal' },
    { label: 'Display', value: hw.screenWidth + 'x' + hw.screenHeight, accent: 'amber' },
  ];

  items.forEach((item, i) => {
    const card = createMetricCard(item);
    card.classList.add('stagger-' + (i + 1));
    grid.appendChild(card);
  });

  container.appendChild(grid);

  const info = document.createElement('div'); info.className = 'card animate-in stagger-4';
  info.style.marginTop = 'var(--space-6)'; info.style.padding = 'var(--space-4) var(--space-6)';
  info.style.fontFamily = 'var(--font-mono)'; info.style.fontSize = '13px'; info.style.color = 'var(--text-muted)';
  info.textContent = 'GPU Type: ' + hw.gpuType + (hw.isMobile ? '  |  Mobile device detected' : '  |  Desktop device') + (hw.renderer ? '  |  Renderer: ' + hw.renderer : '');
  container.appendChild(info);
}
