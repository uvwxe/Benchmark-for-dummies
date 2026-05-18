export interface StatOpts {
  label: string;
  value: string;
  unit?: string;
  bar?: number;
  accent?: string;
}

export function createStat(opts: StatOpts): HTMLElement {
  const el = document.createElement('div');
  el.className = 'stat card card-sm animate-in';
  if (opts.accent) el.dataset.accent = opts.accent;

  const label = document.createElement('div');
  label.className = 'stat-label';
  label.textContent = opts.label;

  const value = document.createElement('div');
  value.className = 'stat-value';
  value.textContent = opts.value;

  el.appendChild(label);
  el.appendChild(value);

  if (opts.unit) {
    const unit = document.createElement('span');
    unit.className = 'stat-unit';
    unit.textContent = opts.unit;
    el.appendChild(unit);
  }

  if (opts.bar != null) {
    const bar = document.createElement('div');
    bar.className = 'stat-bar';
    const fill = document.createElement('div');
    fill.className = 'stat-bar-fill';
    requestAnimationFrame(() => {
      fill.style.width = Math.min(1, Math.max(0, opts.bar!)) * 100 + '%';
    });
    bar.appendChild(fill);
    el.appendChild(bar);
  }

  return el;
}