import type { StorageResult, StorageBreakdown } from '@core/types';

const DB_NAME = 'bench-storage-test';
const STORE = 'chunks';
const CHUNK = 65536;
const SMALL = 4096;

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

    // Seq write
    const seqN = 256;
    let t = performance.now();
    await writeChunks(db, bigData, seqN, 'seq-');
    b.seqWriteMBps = Math.round((seqN * CHUNK / 1024 / 1024 / ((performance.now() - t) / 1000)) * 100) / 100;
    opts.onProgress(25);

    // Seq read
    t = performance.now();
    await readChunks(db, seqN, 'seq-');
    b.seqReadMBps = Math.round((seqN * CHUNK / 1024 / 1024 / ((performance.now() - t) / 1000)) * 100) / 100;
    opts.onProgress(50);

    // Random 4K write
    const randN = 1000;
    t = performance.now();
    await writeChunks(db, smallData, randN, 'rand-');
    b.rand4kWriteIops = Math.round(randN / ((performance.now() - t) / 1000));
    opts.onProgress(75);

    // Random 4K read
    t = performance.now();
    await readChunks(db, randN, 'rand-');
    b.rand4kReadIops = Math.round(randN / ((performance.now() - t) / 1000));
    opts.onProgress(100);

    db.close();
    indexedDB.deleteDatabase(DB_NAME);

    const score = Math.min(1500, Math.round(
      Math.min(375, (b.seqWriteMBps / 50) * 375) +
      Math.min(375, (b.seqReadMBps / 100) * 375) +
      Math.min(375, (b.rand4kWriteIops / 500) * 375) +
      Math.min(375, (b.rand4kReadIops / 800) * 375)
    ));

    this.running = false;
    opts.onComplete({ score, breakdown: b, duration: performance.now() - startTime });
  }

  stop(): void { this.running = false; }
}
