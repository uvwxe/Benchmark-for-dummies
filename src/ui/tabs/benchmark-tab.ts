import type { HardwareInfo, CompositeResult, BenchPhase, BenchmarkPreset } from '@core/types';
import { tierLabel, PRESETS } from '@core/types';
import { createPhaseRail, updatePhaseRail } from '@ui/components/phase-indicator';
import { createStat } from '@ui/components/metric-card';
import { createScoreDisplay } from '@ui/components/score-ring';
import { createChart } from '@ui/components/chart-canvas';

export interface BenchCallbacks {
  onStart: () => void;
  onStop: () => void;
  onPresetChange: (p: BenchmarkPreset) => void;
}

export function renderBenchmarkTab(container: HTMLElement, hw: HardwareInfo, cb: BenchCallbacks): {
  setPhase: (p: BenchPhase, pct: number, fps?: number) => void;
  setResults: (c: CompositeResult) => void;
} {
  let running = false;
  let preset: BenchmarkPreset = 'standard';
  let phaseRail: HTMLElement | null = null;
  let fpsChart: ReturnType<typeof createChart> | null = null;

  function idle() {
    container.innerHTML = '';
    const hero = document.createElement('div'); hero.className = 'hero';
    const title = document.createElement('h1'); title.className = 'hero-title animate-in';
    title.textContent = 'Benchmark';
    const sub = document.createElement('p'); sub.className = 'hero-sub animate-in';
    sub.style.animationDelay = '0.1s';
    sub.textContent = 'Test your GPU, CPU, RAM, and storage';
    hero.appendChild(title);
    hero.appendChild(sub);

    const group = document.createElement('div'); group.className = 'preset-group';
    group.style.marginBottom = 'var(--space-6)';
    (Object.keys(PRESETS) as BenchmarkPreset[]).forEach(k => {
      const btn = document.createElement('button'); btn.className = 'preset-btn' + (k === preset ? ' active' : '');
      btn.textContent = PRESETS[k].label;
      btn.addEventListener('click', () => {
        preset = k; cb.onPresetChange(k);
        group.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      group.appendChild(btn);
    });
    hero.appendChild(group);

    const actions = document.createElement('div'); actions.className = 'hero-actions';
    const startBtn = document.createElement('button'); startBtn.className = 'btn btn-primary btn-lg';
    startBtn.textContent = 'Start Benchmark';
    actions.appendChild(startBtn);
    hero.appendChild(actions);

    container.appendChild(hero);

    const canvas = document.createElement('canvas'); canvas.id = 'benchmark-canvas';
    canvas.width = 800; canvas.height = 400; canvas.style.display = 'none';
    container.appendChild(canvas);

    startBtn.addEventListener('click', () => {
      running = true; runningView();
      requestAnimationFrame(() => cb.onStart());
    });
  }

  function runningView() {
    container.innerHTML = '';
    const hero = document.createElement('div'); hero.className = 'hero';
    hero.style.paddingBottom = '0';
    const title = document.createElement('h1'); title.className = 'hero-title';
    title.textContent = 'Testing\u2026';
    hero.appendChild(title);
    container.appendChild(hero);

    phaseRail = createPhaseRail(); container.appendChild(phaseRail);

    const status = document.createElement('div');
    status.id = 'bench-status';
    status.className = 'phase-status';
    status.innerHTML = '<strong>GPU</strong> — 0%';
    container.appendChild(status);

    const progress = document.createElement('div'); progress.className = 'progress-track';
    progress.style.margin = '0 auto var(--space-8)';
    progress.style.maxWidth = '400px';
    const fill = document.createElement('div'); fill.className = 'progress-fill';
    fill.id = 'progress-fill'; fill.style.width = '0%';
    progress.appendChild(fill); container.appendChild(progress);

    const canvas = document.createElement('canvas'); canvas.id = 'benchmark-canvas';
    canvas.width = 800; canvas.height = 400;
    canvas.style.width = '100%'; canvas.style.maxWidth = '600px';
    canvas.style.display = 'block'; canvas.style.margin = '0 auto';
    canvas.style.borderRadius = 'var(--radius-lg)';
    container.appendChild(canvas);

    const stopBtn = document.createElement('button'); stopBtn.className = 'btn btn-danger';
    stopBtn.textContent = 'Stop';
    const center = document.createElement('div'); center.style.textAlign = 'center';
    center.style.marginTop = 'var(--space-6)';
    center.appendChild(stopBtn); container.appendChild(center);

    stopBtn.addEventListener('click', () => { cb.onStop(); running = false; idle(); });
  }

  function setPhase(phase: BenchPhase, pct: number, fps?: number) {
    if (!running && phase !== 'idle') { running = true; runningView(); }
    if (phase !== 'idle' && phaseRail) updatePhaseRail(phaseRail, phase, pct);
    const fill = document.getElementById('progress-fill');
    if (fill) fill.style.width = pct + '%';
    const s = document.getElementById('bench-status');
    if (s) s.innerHTML = '<strong>' + phase.toUpperCase() + '</strong> — ' + pct + '%' + (fps ? ' | ' + fps + ' FPS' : '');
  }

  function setResults(c: CompositeResult) {
    running = false; container.innerHTML = '';
    const tier = c.tier;

    const display = createScoreDisplay(c.totalScore, 10000, 'Overall Score', tier);
    container.appendChild(display);

    const sec = document.createElement('div');
    sec.className = 'section-title';
    sec.textContent = 'Breakdown';
    sec.style.marginTop = 'var(--space-4)';
    container.appendChild(sec);

    const grid = document.createElement('div'); grid.className = 'grid-4';
    const subs = [
      { label: 'GPU', value: String(c.breakdown.gpu), unit: '/ 10000', bar: c.breakdown.gpu / 10000, accent: 'teal' },
      { label: 'CPU', value: String(c.breakdown.cpu), unit: '/ 2500', bar: c.breakdown.cpu / 2500, accent: 'blue' },
      { label: 'RAM', value: String(c.breakdown.ram), unit: '/ 2000', bar: c.breakdown.ram / 2000, accent: 'purple' },
      { label: 'Storage', value: String(c.breakdown.storage), unit: '/ 1500', bar: c.breakdown.storage / 1500, accent: 'amber' },
    ];
    subs.forEach((s, i) => {
      const card = createStat(s);
      card.classList.add('stagger-' + (i + 1)); grid.appendChild(card);
    });
    container.appendChild(grid);

    if (c.gpu && c.gpu.samples.length > 0) {
      fpsChart = createChart({ width: 800, height: 200 });
      fpsChart.el.style.marginTop = 'var(--space-6)';
      container.appendChild(fpsChart.el);
      fpsChart.update(c.gpu.samples);
    }

    const sec2 = document.createElement('div');
    sec2.className = 'section-title';
    sec2.textContent = 'Metrics';
    sec2.style.marginTop = 'var(--space-6)';
    container.appendChild(sec2);

    const mGrid = document.createElement('div'); mGrid.className = 'grid-2';
    if (c.gpu) {
      mGrid.appendChild(createStat({ label: 'Avg FPS', value: String(c.gpu.avgFps), unit: 'fps' }));
      mGrid.appendChild(createStat({ label: '5% Low', value: String(c.gpu.lowFps), unit: 'fps' }));
    }
    mGrid.appendChild(createStat({ label: 'Percentile', value: String(c.percentile), unit: '%' }));
    mGrid.appendChild(createStat({ label: 'Tier', value: tierLabel(tier) }));
    container.appendChild(mGrid);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:var(--space-3);justify-content:center;margin-top:var(--space-8)';
    const again = document.createElement('button'); again.className = 'btn btn-primary btn-lg'; again.textContent = 'Run Again';
    again.addEventListener('click', () => idle()); actions.appendChild(again);
    const exp = document.createElement('button'); exp.className = 'btn btn-secondary'; exp.textContent = 'Export Results';
    exp.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(c, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'benchmark.json';
      a.click(); URL.revokeObjectURL(url);
    });
    actions.appendChild(exp); container.appendChild(actions);

    const h = document.createElement('canvas'); h.id = 'benchmark-canvas';
    h.width = 800; h.height = 400; h.style.display = 'none';
    container.appendChild(h);
  }

  idle();
  return { setPhase, setResults };
}