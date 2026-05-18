import type { RamResult, RamBreakdown } from '@core/types';

const ARRAY_SIZE = 128 * 1024 * 1024;
const MAX_RAND_ITERS = 50_000_000;

const REF_SEQ = 60;
const REF_RAND = 8;
const REF_MIXED = 6;

let running = false;

self.onmessage = (e: MessageEvent) => {
  const msg = e.data;
  if (msg.type === 'start') run();
  else if (msg.type === 'stop') { running = false; }
};

function run(): void {
  if (running) return;
  running = true;
  try {
    const start = performance.now();
    const breakdown: RamBreakdown = { seqReadGBps: 0, randReadGBps: 0, mixedGBps: 0 };

    const arr = new Float64Array(ARRAY_SIZE);
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random();

    if (!running) return;

    const seqStart = performance.now();
    let sum = 0.0;
    for (let i = 0; i < arr.length; i++) sum += arr[i];
    const seqElapsed = Math.max(1, performance.now() - seqStart);
    breakdown.seqReadGBps = Math.round((arr.byteLength / 1024 / 1024 / 1024 / (seqElapsed / 1000)) * 100) / 100;
    self.postMessage({ type: 'progress', pct: 33 });

    if (!running) return;

    const numElems = Math.min(arr.length, 20_000_000);
    const indices = new Uint32Array(numElems);
    for (let i = 0; i < indices.length; i++) indices[i] = i;
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = indices[i];
      indices[i] = indices[j];
      indices[j] = t;
    }

    if (!running) return;

    const randStart = performance.now();
    let idx = 0;
    const randIters = Math.min(MAX_RAND_ITERS, indices.length * 2);
    for (let i = 0; i < randIters; i++) {
      sum += arr[indices[idx]];
      idx = (indices[idx] * 7919 + 1) % indices.length;
    }
    const randElapsed = Math.max(1, performance.now() - randStart);
    breakdown.randReadGBps = Math.round((randIters * 8 / 1024 / 1024 / 1024 / (randElapsed / 1000)) * 100) / 100;
    self.postMessage({ type: 'progress', pct: 66 });

    if (!running) return;

    const mixedArr = new Float64Array(ARRAY_SIZE);
    for (let i = 0; i < mixedArr.length; i++) mixedArr[i] = i;

    if (!running) return;

    const mixedStart = performance.now();
    const mixedIters = Math.min(mixedArr.length, 30_000_000);
    for (let i = 0; i < mixedIters; i++) {
      mixedArr[Math.floor(Math.random() * mixedArr.length)] = mixedArr[Math.floor(Math.random() * mixedArr.length)] + 1;
    }
    const mixedElapsed = Math.max(1, performance.now() - mixedStart);
    breakdown.mixedGBps = Math.round((mixedIters * 16 / 1024 / 1024 / 1024 / (mixedElapsed / 1000)) * 100) / 100;
    self.postMessage({ type: 'progress', pct: 100 });

    const score = Math.min(5000, Math.round(
      Math.min(1667, (breakdown.seqReadGBps / REF_SEQ) * 1667) +
      Math.min(1667, (breakdown.randReadGBps / REF_RAND) * 1667) +
      Math.min(1666, (breakdown.mixedGBps / REF_MIXED) * 1666)
    ));

    running = false;
    self.postMessage({ type: 'complete', result: { score, breakdown, duration: performance.now() - start } });
    void sum;
  } catch (e) {
    running = false;
    self.postMessage({ type: 'error', error: (e as Error).message });
  }
}
