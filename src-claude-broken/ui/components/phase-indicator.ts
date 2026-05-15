const PHASES = ['gpu', 'cpu', 'ram', 'storage'] as const;

export function createPhaseRail(): HTMLElement {
  const wrap = document.createElement('div');
  const rail = document.createElement('div'); rail.className = 'phase-rail';
  const labels = document.createElement('div'); labels.className = 'phase-labels';

  PHASES.forEach((ph, i) => {
    const dot = document.createElement('div'); dot.className = 'phase-dot'; dot.dataset.phase = ph;
    rail.appendChild(dot);
    if (i < PHASES.length - 1) {
      const line = document.createElement('div'); line.className = 'phase-line'; line.dataset.after = ph;
      rail.appendChild(line);
    }
    const lbl = document.createElement('span'); lbl.textContent = ph.toUpperCase(); lbl.dataset.phase = ph;
    labels.appendChild(lbl);
  });

  wrap.appendChild(rail); wrap.appendChild(labels);
  return wrap;
}

export function updatePhaseRail(wrap: HTMLElement, activePhase: string, pct: number): void {
  const rail = wrap.querySelector('.phase-rail')!;
  const labels = wrap.querySelector('.phase-labels')!;
  const idx = PHASES.indexOf(activePhase as any);

  rail.querySelectorAll('.phase-dot').forEach((dot, i) => {
    const d = dot as HTMLElement;
    d.classList.remove('active', 'done');
    if (i < idx) d.classList.add('done');
    else if (i === idx) d.classList.add('active');
  });

  rail.querySelectorAll('.phase-line').forEach((line, i) => {
    const l = line as HTMLElement;
    l.classList.remove('done', 'active');
    if (i < idx) l.classList.add('done');
    else if (i === idx) l.classList.add('active');
  });

  labels.querySelectorAll('span').forEach((lbl, i) => {
    const s = lbl as HTMLElement;
    s.classList.remove('active', 'done');
    if (i < idx) s.classList.add('done');
    else if (i === idx) s.classList.add('active');
  });
}
