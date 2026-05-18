import type { RamResult } from '@core/types';
import RamWorker from './worker?worker';

export class RamBenchmark {
  private running = false;
  private worker: Worker | null = null;

  start(opts: { duration: number; onProgress: (pct: number) => void; onComplete: (result: RamResult) => void }): void {
    if (this.running) return;
    this.running = true;

    this.worker = new RamWorker();
    this.worker.onerror = () => {
      this.running = false;
      this.worker = null;
      opts.onComplete({ score: 0, breakdown: { seqReadGBps: 0, randReadGBps: 0, mixedGBps: 0 }, duration: 0 });
    };
    this.worker.onmessage = (e: MessageEvent) => {
      const msg = e.data;
      if (msg.type === 'progress') {
        opts.onProgress(msg.pct);
      } else if (msg.type === 'complete') {
        this.running = false;
        this.worker = null;
        opts.onComplete(msg.result);
      } else if (msg.type === 'error') {
        this.running = false;
        this.worker = null;
        opts.onComplete({ score: 0, breakdown: { seqReadGBps: 0, randReadGBps: 0, mixedGBps: 0 }, duration: 0 });
      }
    };

    this.worker.postMessage({ type: 'start', duration: opts.duration });
  }

  stop(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.running = false;
    }
  }
}
