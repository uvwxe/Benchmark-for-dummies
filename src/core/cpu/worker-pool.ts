export interface PoolTest { id: string; duration: number }
export interface PoolResult { testId: string; opsPerSec: number }

export class WorkerPool {
  private workers: Worker[] = [];
  private active = false;

  async start(tests: PoolTest[], onProgress: (pct: number) => void): Promise<PoolResult[]> {
    this.active = true;
    const count = Math.min(navigator.hardwareConcurrency || 4, 16, tests.length);
    const results: PoolResult[] = [];
    let nextTest = 0;
    let completed = 0;

    const spawn = (): Promise<void> => {
      const workerPromise = new Promise<void>((resolve, reject) => {
        const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
        this.workers.push(worker);
        worker.onerror = (e) => { reject(new Error(e.message)); };
        const runNext = () => {
          if (!this.active || nextTest >= tests.length) { resolve(); return; }
          const test = tests[nextTest++];
          worker.postMessage({ type: 'start', testId: test.id, duration: test.duration });
          worker.onmessage = (e) => {
            if (e.data.type === 'done') {
              results.push({ testId: e.data.testId, opsPerSec: e.data.opsPerSec });
              completed++;
              onProgress(Math.min(100, Math.round((completed / tests.length) * 100)));
              runNext();
            }
          };
        };
        runNext();
      });
      const timeout = new Promise<void>((_, reject) => setTimeout(() => reject(new Error('Worker timeout')), 30000));
      return Promise.race([workerPromise, timeout]);
    };

    const promises = [];
    for (let i = 0; i < count; i++) { if (nextTest < tests.length) promises.push(spawn()); }
    await Promise.all(promises);
    return results;
  }

  stop(): void { this.active = false; for (const w of this.workers) w.terminate(); this.workers = []; }
}
