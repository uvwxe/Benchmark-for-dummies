import type { BenchmarkRun } from '@core/types';

const DB_NAME = 'bench-persist';
const RUNS = 'runs';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(RUNS)) req.result.createObjectStore(RUNS, { keyPath: 'id' }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveRun(run: BenchmarkRun): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(RUNS, 'readwrite');
    tx.objectStore(RUNS).put(run);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function getRuns(): Promise<BenchmarkRun[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(RUNS, 'readonly').objectStore(RUNS).getAll();
    req.onsuccess = () => { db.close(); resolve(req.result.sort((a, b) => b.date.localeCompare(a.date))); };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

export async function clearRuns(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(RUNS, 'readwrite');
    tx.objectStore(RUNS).clear();
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export function generateRunId(): string { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }
