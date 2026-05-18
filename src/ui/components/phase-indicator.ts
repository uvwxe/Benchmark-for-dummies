const PHASES = ['gpu', 'cpu', 'ram', 'storage'] as const;

export function createPhaseRail(): HTMLElement {
  const wrap = document.createElement('div');
  const rail = document.createElement('div'); rail.className = 'phase-rail';
  PHASES.forEach((ph, i) => {
    const dot = document.createElement('div'); dot.className = 'phase-dot'; dot.dataset.phase = ph;
    rail.appendChild(dot);
    if (i < PHASES.length - 1) {
      const line = document.createElement('div'); line.className = 'phase-line'; line.dataset.after = ph;
      rail.appendChild(line);
    }
  });
  wrap.appendChild(rail);
  return wrap;
}

export function updatePhaseRail(wrap: HTMLElement, activePhase: string, _pct: number): void {
  const rail = wrap.querySelector('.phase-rail')!;
  const idx = PHASES.indexOf(activePhase as any);
  rail.querySelectorAll('.phase-dot').forEach((dot, i) => {
    const d = dot as HTMLElement;
    d.classList.remove('active', 'done');
    if (i < idx) d.classList.add('done');
    else if (i === idx) d.classList.add('active');
  });
  rail.querySelectorAll('.phase-line').forEach((line, i) => {
    const l = line as HTMLElement;
    l.classList.remove('done');
    if (i < idx) l.classList.add('done');
  });
}