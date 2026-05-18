import type { StorageResult, StorageBreakdown } from '@core/types';

const DB_NAME = 'bench-storage-test';
const STORE = 'chunks';
const CHUNK = 262144;
const SMALL = 4096;

const REF_SEQ_WRITE = 2000;
const REF_SEQ_READ = 2500;
const REF_RAND_WRITE = 5000;
const REF_RAND_READ = 8000;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function writeChunks(db: IDBDatabase, data: Uint8Array, count: number, prefix: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (let i = 0; i < count; i++) store.put(data, `${prefix}${i}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function readChunks(db: IDBDatabase, count: number, prefix: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    for (let i = 0; i < count; i++) store.get(`${prefix}${i}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export class StorageBenchmark {
  private running = false;

  async start(opts: { duration: number; onProgress: (pct: number) => void; onComplete: (result: StorageResult) => void }): Promise<void> {
    if (this.running) return;
    this.running = true;
    const startTime = performance.now();
    const empty = (): StorageResult => ({ score: 0, breakdown: { seqWriteMBps: 0, seqReadMBps: 0, rand4kReadIops: 0, rand4kWriteIops: 0 }, duration: 0 });

    let db: IDBDatabase;
    try { db = await openDB(); } catch { this.running = false; opts.onComplete(empty()); return; }

    const b: StorageBreakdown = { seqWriteMBps: 0, seqReadMBps: 0, rand4kReadIops: 0, rand4kWriteIops: 0 };
    const bigData = new Uint8Array(CHUNK);
    const smallData = new Uint8Array(SMALL);
    for (let i = 0; i < bigData.length; i++) bigData[i] = i & 0xff;
    for (let i = 0; i < smallData.length; i++) smallData[i] = i & 0xff;

    const scaleFactor = Math.max(0.3, Math.min(2.5, opts.duration / 7000));
    const seqN = Math.max(64, Math.round(512 * scaleFactor));
    const randN = Math.max(500, Math.round(2000 * scaleFactor));

    try {
      const t = performance.now();
      await writeChunks(db, bigData, seqN, 'seq-');
      b.seqWriteMBps = Math.round((seqN * CHUNK / 1024 / 1024 / ((performance.now() - t) / 1000)) * 100) / 100;
    } catch { b.seqWriteMBps = 0; }
    opts.onProgress(25);

    try {
      const t = performance.now();
      await readChunks(db, seqN, 'seq-');
      b.seqReadMBps = Math.round((seqN * CHUNK / 1024 / 1024 / ((performance.now() - t) / 1000)) * 100) / 100;
    } catch { b.seqReadMBps = 0; }
    opts.onProgress(50);

    try {
      const t = performance.now();
      await writeChunks(db, smallData, randN, 'rand-');
      b.rand4kWriteIops = Math.round(randN / ((performance.now() - t) / 1000));
    } catch { b.rand4kWriteIops = 0; }
    opts.onProgress(75);

    try {
      const t = performance.now();
      await readChunks(db, randN, 'rand-');
      b.rand4kReadIops = Math.round(randN / ((performance.now() - t) / 1000));
    } catch { b.rand4kReadIops = 0; }
    opts.onProgress(100);

    db.close();
    indexedDB.deleteDatabase(DB_NAME);

    const score = Math.min(3000, Math.round(
      Math.min(750, (b.seqWriteMBps / REF_SEQ_WRITE) * 750) +
      Math.min(750, (b.seqReadMBps / REF_SEQ_READ) * 750) +
      Math.min(750, (b.rand4kWriteIops / REF_RAND_WRITE) * 750) +
      Math.min(750, (b.rand4kReadIops / REF_RAND_READ) * 750)
    ));

    this.running = false;
    opts.onComplete({ score, breakdown: b, duration: performance.now() - startTime });
  }

  stop(): void { this.running = false; }
}
