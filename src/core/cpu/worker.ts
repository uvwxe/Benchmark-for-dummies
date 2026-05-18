function runSieve(duration: number, onProgress: (pct: number, ops: number) => void): number {
  const start = performance.now();
  let iterations = 0;
  while (performance.now() - start < duration) {
    const limit = 10_000_000;
    const sieve = new Uint8Array(limit + 1);
    for (let i = 2; i * i <= limit; i++) {
      if (!sieve[i]) {
        for (let j = i * i; j <= limit; j += i) sieve[j] = 1;
      }
    }
    iterations++;
    if (iterations % 1 === 0) {
      const elapsed = performance.now() - start;
      onProgress(Math.min(100, (elapsed / duration) * 100), Math.round((iterations / elapsed) * 1000));
    }
  }
  return Math.round((iterations / duration) * 1000);
}

function runMatrix(duration: number, onProgress: (pct: number, ops: number) => void): number {
  const N = 256;
  const a = new Float32Array(N * N);
  const b = new Float32Array(N * N);
  const c = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { a[i] = Math.random(); b[i] = Math.random(); }
  const start = performance.now();
  let iterations = 0;
  while (performance.now() - start < duration) {
    c.fill(0);
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
      const aik = a[i * N + k];
      for (let j = 0; j < N; j++) c[i * N + j] += aik * b[k * N + j];
    }
    iterations++;
    onProgress(Math.min(100, ((performance.now() - start) / duration) * 100), Math.round((iterations / ((performance.now() - start) / 1000))));
  }
  return Math.round((iterations / duration) * 1000);
}

function runSha256(duration: number, onProgress: (pct: number, ops: number) => void): number {
  const block = new Uint32Array(64);
  for (let i = 0; i < 64; i++) block[i] = (i * 0x01000193) >>> 0;
  const start = performance.now();
  let iterations = 0;
  while (performance.now() - start < duration) {
    let h0 = 0x6a09e667 >>> 0, h1 = 0xbb67ae85 >>> 0, h2 = 0x3c6ef372 >>> 0, h3 = 0xa54ff53a >>> 0;
    let h4 = 0x510e527f >>> 0, h5 = 0x9b05688c >>> 0, h6 = 0x1f83d9ab >>> 0, h7 = 0x5be0cd19 >>> 0;
    for (let i = 0; i < 64; i++) {
      const s0 = ((h4 >>> 2) | (h4 << 30)) ^ ((h4 >>> 13) | (h4 << 19)) ^ ((h4 >>> 22) | (h4 << 10));
      const s1 = ((h0 >>> 6) | (h0 << 26)) ^ ((h0 >>> 11) | (h0 << 21)) ^ ((h0 >>> 25) | (h0 << 7));
      const t1 = (h7 + s0 + ((h4 & h5) ^ (~h4 & h6)) + block[i]) >>> 0;
      const t2 = (s1 + ((h0 & h1) ^ (h0 & h2) ^ (h1 & h2))) >>> 0;
      h7 = h6; h6 = h5; h5 = h4; h4 = (h3 + t1) >>> 0;
      h3 = h2; h2 = h1; h1 = h0; h0 = (t1 + t2) >>> 0;
    }
    iterations++;
    if (iterations % 10 === 0) onProgress(Math.min(100, ((performance.now() - start) / duration) * 100), Math.round((iterations / ((performance.now() - start) / 1000))));
  }
  return Math.round((iterations / duration) * 1000);
}

function runSort(duration: number, onProgress: (pct: number, ops: number) => void): number {
  const start = performance.now();
  let iterations = 0;
  while (performance.now() - start < duration) {
    const arr = new Float64Array(1_000_000);
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random();
    const tmp = new Float64Array(arr.length);
    for (let size = 1; size < arr.length; size *= 2) {
      for (let lo = 0; lo < arr.length - size; lo += size * 2) {
        const mid = lo + size, hi = Math.min(lo + size * 2, arr.length);
        let i = lo, j = mid, k = lo;
        while (i < mid && j < hi) tmp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];
        while (i < mid) tmp[k++] = arr[i++];
        while (j < hi) tmp[k++] = arr[j++];
        for (let x = lo; x < hi; x++) arr[x] = tmp[x];
      }
    }
    iterations++;
    onProgress(Math.min(100, ((performance.now() - start) / duration) * 100), Math.round((iterations / ((performance.now() - start) / 1000))));
  }
  return Math.round((iterations / duration) * 1000);
}

function runCompress(duration: number, onProgress: (pct: number, ops: number) => void): number {
  const src = new Uint8Array(65536);
  for (let i = 0; i < src.length; i++) src[i] = (i * 7) & 0xff;
  const out = new Uint8Array(src.length * 2);
  const start = performance.now();
  let iterations = 0;
  while (performance.now() - start < duration) {
    let si = 0, oi = 0;
    while (si < src.length && oi < out.length - 3) {
      let bestLen = 0, bestOff = 0;
      const maxOff = Math.min(si, 4096);
      for (let off = 1; off <= maxOff; off++) {
        let len = 0;
        while (si + len < src.length && len < 258 && src[si + len] === src[si - off + len]) len++;
        if (len > bestLen) { bestLen = len; bestOff = off; }
      }
      if (bestLen >= 3) { out[oi++] = bestLen - 3; out[oi++] = bestOff - 1; out[oi++] = bestLen >> 8; si += bestLen; }
      else { out[oi++] = src[si++]; }
    }
    iterations++;
    onProgress(Math.min(100, ((performance.now() - start) / duration) * 100), Math.round((iterations / ((performance.now() - start) / 1000))));
  }
  return Math.round((iterations / duration) * 1000);
}

const tests: Record<string, (d: number, p: (pct: number, ops: number) => void) => number> = { sieve: runSieve, matrix: runMatrix, sha256: runSha256, sort: runSort, compress: runCompress };

self.onmessage = (e: MessageEvent) => {
  try {
    const { type, testId, duration } = e.data;
    if (type !== 'start') return;
    const fn = tests[testId];
    if (!fn) { self.postMessage({ type: 'done', testId, opsPerSec: 0 }); return; }
    let lastProgress = 0;
    const opsPerSec = fn(duration, (pct, ops) => {
      if (pct - lastProgress > 5) { lastProgress = pct; self.postMessage({ type: 'progress', testId, pct, opsPerSec: ops }); }
    });
    self.postMessage({ type: 'done', testId, opsPerSec });
  } catch (e) {
    self.postMessage({ type: 'error', error: (e as Error).message });
  }
};
