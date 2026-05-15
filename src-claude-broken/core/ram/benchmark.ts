import type { RamResult, RamBreakdown } from '@core/types';

const ARRAY_SIZE = 64 * 1024 * 1024;

export class RamBenchmark {
  private running = false;

  start(opts: { duration: number; onProgress: (pct: number) => void; onComplete: (result: RamResult) => void }): void {
    if (this.running) return;
    this.running = true;
    const start = performance.now();
    const breakdown: RamBreakdown = { seqReadGBps: 0, randReadGBps: 0, mixedGBps: 0 };

    const arr = new Float64Array(ARRAY_SIZE);
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random();

    // Sequential read
    const seqStart = performance.now();
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i];
    breakdown.seqReadGBps = Math.round((arr.byteLength / 1024 / 1024 / 1024 / ((performance.now() - seqStart) / 1000)) * 100) / 100;
    opts.onProgress(33);

    // Random read (pointer chasing)
    const indices = new Uint32Array(arr.length);
    for (let i = 0; i < indices.length; i++) indices[i] = i;
    for (let i = indices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = indices[i]; indices[i] = indices[j]; indices[j] = t; }

    const randStart = performance.now();
    let idx = 0;
    const randIters = Math.min(arr.length, 10_000_000);
    for (let i = 0; i < randIters; i++) { sum += arr[indices[idx]]; idx = indices[idx] % arr.length; }
    breakdown.randReadGBps = Math.round((randIters * 8 / 1024 / 1024 / 1024 / ((performance.now() - randStart) / 1000)) * 100) / 100;
    opts.onProgress(66);

    // Mixed read/write
    const mixedArr = new Float64Array(ARRAY_SIZE);
    for (let i = 0; i < mixedArr.length; i++) mixedArr[i] = i;
    const mixedStart = performance.now();
    const mixedIters = Math.min(mixedArr.length, 10_000_000);
    for (let i = 0; i < mixedIters; i++) {
      mixedArr[Math.floor(Math.random() * mixedArr.length)] = mixedArr[Math.floor(Math.random() * mixedArr.length)] + 1;
    }
    breakdown.mixedGBps = Math.round((mixedIters * 16 / 1024 / 1024 / 1024 / ((performance.now() - mixedStart) / 1000)) * 100) / 100;
    opts.onProgress(100);

    // Score
    const score = Math.min(2000, Math.round(
      Math.min(667, (breakdown.seqReadGBps / 15) * 667) +
      Math.min(667, (breakdown.randReadGBps / 3) * 667) +
      Math.min(666, (breakdown.mixedGBps / 2) * 666)
    ));

    this.running = false;
    opts.onComplete({ score, breakdown, duration: performance.now() - start });
    void sum; // prevent optimization
  }

  stop(): void { this.running = false; }
}
