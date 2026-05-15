import type { HardwareInfo, CompositeResult, BenchPhase, BenchmarkPreset } from '@core/types';
import { tierFromScore, tierLabel, tierColor, PRESETS } from '@core/types';
import { createPhaseRail, updatePhaseRail } from '@ui/components/phase-indicator';
import { createMetricCard } from '@ui/components/metric-card';
import { createScoreRing } from '@ui/components/score-ring';
import { createChart } from '@ui/components/chart-canvas';

export interface BenchTabCallbacks {
  onStart: () => void;
  onStop: () => void;
  onPresetChange: (p: BenchmarkPreset) => void;
}

export function renderBenchmarkTab(container: HTMLElement, hw: HardwareInfo, cb: BenchTabCallbacks): {
  setPhase: (phase: BenchPhase, pct: number, fps?: number) => void;
  setResults: (composite: CompositeResult) => void;
} {
  let running = false;
  let preset: BenchmarkPreset = 'standard';
  let phaseRailEl: HTMLElement | null = null;
  let fpsChart: ReturnType<typeof createChart> | null = null;

  function renderIdle() {
    container.innerHTML = '';
    const header = document.createElement('div'); header.className = 'section-header';
    const title = document.createElement('h2'); title.className = 'section-title'; title.textContent = 'Run Benchmark';
    header.appendChild(title); container.appendChild(header);

    const subtitle = document.createElement('p'); subtitle.className = 'section-subtitle';
    subtitle.textContent = 'Test GPU, CPU, RAM, and Storage performance';
    container.appendChild(subtitle);

    const presetGroup = document.createElement('div'); presetGroup.className = 'preset-group';
    presetGroup.style.marginBottom = 'var(--space-6)';
    (Object.keys(PRESETS) as BenchmarkPreset[]).forEach(key => {
      const btn = document.createElement('button'); btn.className = 'preset-btn' + (key === preset ? ' active' : '');
      btn.textContent = PRESETS[key].label;
      btn.addEventListener('click', () => {
        preset = key; cb.onPresetChange(key);
        presetGroup.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      presetGroup.appendChild(btn);
    });
    container.appendChild(presetGroup);

    const startBtn = document.createElement('button'); startBtn.className = 'btn btn-primary';
    startBtn.style.padding = 'var(--space-4) var(--space-8)'; startBtn.style.fontSize = '16px';
    startBtn.textContent = 'Start Benchmark';
    startBtn.addEventListener('click', () => {
      running = true; renderRunning();
      requestAnimationFrame(() => cb.onStart());
    });
    container.appendChild(startBtn);

    const canvas = document.createElement('canvas'); canvas.id = 'benchmark-canvas';
    canvas.width = 800; canvas.height = 400; canvas.style.display = 'none';
    container.appendChild(canvas);
  }

  function renderRunning() {
    container.innerHTML = '';
    const header = document.createElement('div'); header.className = 'section-header';
    const title = document.createElement('h2'); title.className = 'section-title'; title.textContent = 'Benchmark Running';
    header.appendChild(title); container.appendChild(header);

    phaseRailEl = createPhaseRail(); container.appendChild(phaseRailEl);

    const progress = document.createElement('div'); progress.className = 'progress-track'; progress.style.margin = 'var(--space-6) 0';
    const fill = document.createElement('div'); fill.className = 'progress-fill'; fill.id = 'bench-progress-fill'; fill.style.width = '0%';
    progress.appendChild(fill); container.appendChild(progress);

    const status = document.createElement('p'); status.id = 'bench-status';
    status.style.fontFamily = 'var(--font-mono)'; status.style.fontSize = '14px';
    status.style.color = 'var(--text-secondary)'; status.style.textAlign = 'center';
    status.style.marginBottom = 'var(--space-6)'; status.textContent = 'Running...';
    container.appendChild(status);

    const canvas = document.createElement('canvas'); canvas.id = 'benchmark-canvas';
    canvas.width = 800; canvas.height = 400;
    canvas.style.width = '100%'; canvas.style.maxWidth = '800px';
    canvas.style.borderRadius = 'var(--radius-md)'; canvas.style.display = 'block';
    canvas.style.margin = '0 auto'; container.appendChild(canvas);

    const stopBtn = document.createElement('button'); stopBtn.className = 'btn btn-danger';
    stopBtn.textContent = 'Stop'; stopBtn.style.marginTop = 'var(--space-4)';
    stopBtn.addEventListener('click', () => { cb.onStop(); running = false; renderIdle(); });
    container.appendChild(stopBtn);
  }

  function setPhase(phase: BenchPhase, pct: number, fps?: number) {
    if (!running && phase !== 'idle') { running = true; renderRunning(); }
    if (phase !== 'idle' && phaseRailEl) updatePhaseRail(phaseRailEl, phase, pct);
    const fill = document.getElementById('bench-progress-fill');
    if (fill) fill.style.width = pct + '%';
    const status = document.getElementById('bench-status');
    if (status) status.textContent = phase.toUpperCase() + ' — ' + pct + '%' + (fps ? '  |  ' + fps + ' FPS' : '');
  }

  function setResults(composite: CompositeResult) {
    running = false; container.innerHTML = '';
    const tier = composite.tier;
    const ring = createScoreRing(composite.totalScore, 10000, 'Overall Score', tier);
    ring.style.marginBottom = 'var(--space-8)'; container.appendChild(ring);

    const grid = document.createElement('div'); grid.className = 'grid-4';
    const subs: Array<{ label: string; value: number; max: number; accent: string }> = [
      { label: 'GPU', value: composite.breakdown.gpu, max: 4000, accent: 'teal' },
      { label: 'CPU', value: composite.breakdown.cpu, max: 2500, accent: 'blue' },
      { label: 'RAM', value: composite.breakdown.ram, max: 2000, accent: 'purple' },
      { label: 'Storage', value: composite.breakdown.storage, max: 1500, accent: 'amber' },
    ];
    subs.forEach((s, i) => {
      const card = createMetricCard({ label: s.label, value: String(s.value), unit: '/ ' + s.max, bar: s.value / s.max, accent: s.accent });
      card.classList.add('stagger-' + (i + 1)); grid.appendChild(card);
    });
    container.appendChild(grid);

    if (composite.gpu && composite.gpu.samples.length > 0) {
      fpsChart = createChart({ width: 800, height: 250 });
      fpsChart.el.style.width = '100%'; fpsChart.el.style.maxWidth = '800px';
      fpsChart.el.style.marginTop = 'var(--space-8)'; fpsChart.el.style.borderRadius = 'var(--radius-md)';
      container.appendChild(fpsChart.el); fpsChart.update(composite.gpu.samples);
    }

    const metrics = document.createElement('div'); metrics.className = 'grid-2'; metrics.style.marginTop = 'var(--space-6)';
    if (composite.gpu) {
      metrics.appendChild(createMetricCard({ label: 'Avg FPS', value: String(composite.gpu.avgFps), unit: 'frames/sec' }));
      metrics.appendChild(createMetricCard({ label: '5% Low FPS', value: String(composite.gpu.lowFps), unit: 'worst 5%' }));
    }
    metrics.appendChild(createMetricCard({ label: 'Percentile', value: String(composite.percentile), unit: '%' }));
    metrics.appendChild(createMetricCard({ label: 'Tier', value: tierLabel(tier) }));
    container.appendChild(metrics);

    const actions = document.createElement('div'); actions.style.display = 'flex'; actions.style.gap = 'var(--space-3)'; actions.style.marginTop = 'var(--space-8)';
    const runAgain = document.createElement('button'); runAgain.className = 'btn btn-primary'; runAgain.textContent = 'Run Again';
    runAgain.addEventListener('click', () => renderIdle()); actions.appendChild(runAgain);
    const exportBtn = document.createElement('button'); exportBtn.className = 'btn btn-secondary'; exportBtn.textContent = 'Export JSON';
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(composite, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'benchmark-' + Date.now() + '.json';
      a.click(); URL.revokeObjectURL(url);
    });
    actions.appendChild(exportBtn); container.appendChild(actions);

    const hiddenCanvas = document.createElement('canvas'); hiddenCanvas.id = 'benchmark-canvas';
    hiddenCanvas.width = 800; hiddenCanvas.height = 400; hiddenCanvas.style.display = 'none';
    container.appendChild(hiddenCanvas);
  }

  renderIdle();
  return { setPhase, setResults };
}
