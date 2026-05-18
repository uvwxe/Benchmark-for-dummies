import type { CpuResult, CpuBreakdown } from '@core/types';
import { WorkerPool } from './worker-pool';

const REF: Record<string, number> = { sieve: 50, matrix: 200, sha256: 1000, sort: 30, compress: 500 };
const WEIGHTS: Record<string, number> = { sieve: 0.2, matrix: 0.25, sha256: 0.2, sort: 0.15, compress: 0.2 };

export class CpuBenchmark {
  private pool: WorkerPool | null = null;
  private running = false;

  start(opts: { duration: number; onProgress: (pct: number) => void; onComplete: (result: CpuResult) => void }): void {
    if (this.running) return;
    this.running = true;
    this.pool = new WorkerPool();
    const testDuration = Math.max(2000, opts.duration / 5);
    const tests = ['sieve', 'matrix', 'sha256', 'sort', 'compress'].map(id => ({ id, duration: testDuration }));

    this.pool.start(tests, opts.onProgress).then((results) => {
      const resultMap = new Map(results.map(r => [r.testId, r.opsPerSec]));
      const norm = (id: string) => Math.min(500, ((resultMap.get(id) ?? 0) / REF[id]) * 500);
      const breakdown: CpuBreakdown = { sieve: norm('sieve'), matrix: norm('matrix'), sha256: norm('sha256'), sort: norm('sort'), compress: norm('compress') };
      let score = 0;
      for (const [id, w] of Object.entries(WEIGHTS)) score += breakdown[id as keyof CpuBreakdown] * w;
      this.running = false;
      opts.onComplete({ score: Math.min(2500, Math.round(score * 10)), breakdown, duration: testDuration * 5 });
    }).catch(() => {
      this.running = false;
      opts.onComplete({ score: 0, breakdown: { sieve: 0, matrix: 0, sha256: 0, sort: 0, compress: 0 }, duration: 0 });
    });
  }

  stop(): void { this.running = false; this.pool?.stop(); this.pool = null; }
}
