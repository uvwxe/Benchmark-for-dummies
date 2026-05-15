export interface MetricCardOpts {
  label: string; value: string; unit?: string; bar?: number; tier?: string; accent?: string;
}

export function createMetricCard(opts: MetricCardOpts): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card metric-card animate-in';
  if (opts.accent) card.dataset.accent = opts.accent;

  const label = document.createElement('div'); label.className = 'metric-label'; label.textContent = opts.label;
  const value = document.createElement('div'); value.className = 'metric-value'; value.textContent = opts.value;
  card.appendChild(label); card.appendChild(value);

  if (opts.unit) {
    const unit = document.createElement('div'); unit.className = 'metric-unit'; unit.textContent = opts.unit;
    card.appendChild(unit);
  }

  if (opts.bar != null) {
    const bar = document.createElement('div'); bar.className = 'metric-bar';
    const fill = document.createElement('div'); fill.className = 'metric-bar-fill';
    fill.style.width = Math.min(1, Math.max(0, opts.bar)) * 100 + '%';
    bar.appendChild(fill); card.appendChild(bar);
  }

  if (opts.tier) {
    const badge = document.createElement('span'); badge.className = 'tier-badge'; badge.dataset.tier = opts.tier;
    badge.textContent = opts.tier; card.appendChild(badge);
  }

  return card;
}

export function updateMetricCard(card: HTMLElement, opts: Partial<MetricCardOpts>): void {
  if (opts.value != null) { const v = card.querySelector('.metric-value'); if (v) v.textContent = opts.value; }
  if (opts.label != null) { const l = card.querySelector('.metric-label'); if (l) l.textContent = opts.label; }
  if (opts.bar != null) {
    const fill = card.querySelector('.metric-bar-fill') as HTMLElement | null;
    if (fill) fill.style.width = Math.min(1, Math.max(0, opts.bar!)) * 100 + '%';
  }
  if (opts.tier != null) {
    let badge = card.querySelector('.tier-badge') as HTMLElement | null;
    if (!badge) { badge = document.createElement('span'); badge.className = 'tier-badge'; card.appendChild(badge); }
    badge.dataset.tier = opts.tier; badge.textContent = opts.tier;
  }
}
