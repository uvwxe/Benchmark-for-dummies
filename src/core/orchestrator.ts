import type { HardwareInfo, GpuResult, CpuResult, RamResult, StorageResult } from '@core/types';
import { computeComposite } from '@core/scoring/compute';
import { computePercentile, saveUserScore } from '@core/scoring/percentiles';
import { GpuEngine } from '@core/gpu/engine';
import { CpuBenchmark } from '@core/cpu/benchmark';
import { RamBenchmark } from '@core/ram/benchmark';
import { StorageBenchmark } from '@core/storage/benchmark';
import { EventEmitter } from '@core/events';
import type { BenchStartEvent, PhaseProgressEvent, PhaseDoneEvent, BenchCompleteEvent, BenchmarkPreset, BenchPhase } from '@core/types';
import { PRESETS } from '@core/types';

interface OrchestratorEvents {
  'bench-start': BenchStartEvent;
  'phase-progress': PhaseProgressEvent;
  'phase-done': PhaseDoneEvent;
  'bench-complete': BenchCompleteEvent;
}

export class Orchestrator {
  private events = new EventEmitter<OrchestratorEvents>();
  private gpuEngine = new GpuEngine();
  private cpuBench = new CpuBenchmark();
  private ramBench = new RamBenchmark();
  private storageBench = new StorageBenchmark();
  private _phase: BenchPhase = 'idle';
  private gpuResult: GpuResult | null = null;
  private cpuResult: CpuResult | null = null;
  private ramResult: RamResult | null = null;
  private storageResult: StorageResult | null = null;

  get phase() { return this._phase; }

  on<K extends keyof OrchestratorEvents>(event: K, fn: (data: OrchestratorEvents[K]) => void) {
    return this.events.on(event, fn);
  }

  async start(canvas: HTMLCanvasElement, hardware: HardwareInfo, preset: BenchmarkPreset): Promise<void> {
    if (this._phase !== 'idle') return;
    try {
    const p = PRESETS[preset];
    this.gpuResult = null; this.cpuResult = null; this.ramResult = null; this.storageResult = null;
    this.events.emit('bench-start', { preset });

    this._phase = 'gpu';
    let gpuFailed = false;
    await new Promise<void>((resolve) => {
      const ok = this.gpuEngine.start(canvas, hardware, {
        duration: p.gpu,
        onProgress: (pct, fps) => this.events.emit('phase-progress', { phase: 'gpu', pct, fps }),
        onComplete: (result) => { this.gpuResult = result; this.events.emit('phase-done', { phase: 'gpu', gpuResult: result }); resolve(); },
      });
      if (!ok) { gpuFailed = true; resolve(); }
    });

    this._phase = 'cpu';
    await new Promise<void>((resolve) => {
      this.cpuBench.start({
        duration: p.cpu,
        onProgress: (pct) => this.events.emit('phase-progress', { phase: 'cpu', pct }),
        onComplete: (result) => { this.cpuResult = result; this.events.emit('phase-done', { phase: 'cpu', cpuResult: result }); resolve(); },
      });
    });

    this._phase = 'ram';
    await new Promise<void>((resolve) => {
      this.ramBench.start({
        duration: p.ram,
        onProgress: (pct) => this.events.emit('phase-progress', { phase: 'ram', pct }),
        onComplete: (result) => { this.ramResult = result; this.events.emit('phase-done', { phase: 'ram', ramResult: result }); resolve(); },
      });
    });

    this._phase = 'storage';
    await new Promise<void>((resolve) => {
      this.storageBench.start({
        duration: p.storage,
        onProgress: (pct) => this.events.emit('phase-progress', { phase: 'storage', pct }),
        onComplete: (result) => { this.storageResult = result; this.events.emit('phase-done', { phase: 'storage', storageResult: result }); resolve(); },
      });
    });

    this._phase = 'idle';
    if (gpuFailed) {
      this.events.emit('phase-progress', { phase: 'gpu', pct: 0 });
    }
    const gpuScore = (this.gpuResult as GpuResult | null)?.score ?? 0;
    const cpuScore = (this.cpuResult as CpuResult | null)?.score ?? 0;
    const ramScore = (this.ramResult as RamResult | null)?.score ?? 0;
    const storageScore = (this.storageResult as StorageResult | null)?.score ?? 0;
    const total = gpuScore + cpuScore + ramScore + storageScore;
    const percentile = computePercentile(total);
    saveUserScore(total);
    const composite = computeComposite(this.gpuResult, this.cpuResult, this.ramResult, this.storageResult, percentile);
    this.events.emit('bench-complete', { composite, hardware });
    } catch (e) {
      this._phase = 'idle';
      this.events.emit('bench-complete', {
        composite: { totalScore: 0, percentile: 0, tier: 'legacy' as const, breakdown: { gpu: 0, cpu: 0, ram: 0, storage: 0 }, gpu: this.gpuResult, cpu: this.cpuResult, ram: this.ramResult, storage: this.storageResult },
        hardware,
      });
    }
  }

  stop(): void {
    this.gpuEngine.stop(); this.cpuBench.stop(); this.ramBench.stop(); this.storageBench.stop();
    this._phase = 'idle'; this.events.removeAll();
  }

  resetListeners(): void {
    this.events.removeAll();
  }
}
