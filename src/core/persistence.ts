import type { BenchmarkRun } from '@core/types';

const DB_NAME = 'bench-persist';
const RUNS = 'runs';

function toError(maybe: unknown, fallback: string): Error {
  return maybe instanceof Error ? maybe : new Error(fallback);
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(RUNS)) req.result.createObjectStore(RUNS, { keyPath: 'id' }); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(toError(req.error, 'Failed to open database'));
    } catch (err) {
      reject(toError(err, 'Failed to open database'));
    }
  });
}

export async function saveRun(run: BenchmarkRun): Promise<void> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDB();
    return new Promise((resolve, reject) => {
      try {
        const tx = db!.transaction(RUNS, 'readwrite');
        tx.objectStore(RUNS).put(run);
        tx.oncomplete = () => { db!.close(); resolve(); };
        tx.onerror = () => { db!.close(); reject(toError(tx.error, 'Save run transaction failed')); };
      } catch (err) {
        db!.close();
        reject(toError(err, 'Save run failed'));
      }
    });
  } catch (err) {
    db?.close();
    throw toError(err, 'Save run failed');
  }
}

export async function getRuns(): Promise<BenchmarkRun[]> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDB();
    return new Promise((resolve, reject) => {
      try {
        const req = db!.transaction(RUNS, 'readonly').objectStore(RUNS).getAll();
        req.onsuccess = () => {
          db!.close();
          const runs = req.result;
          try {
            runs.sort((a, b) => {
              const da = a.date || '';
              const db_ = b.date || '';
              return db_.localeCompare(da);
            });
          } catch { /* corrupted date — leave unsorted */ }
          resolve(runs);
        };
        req.onerror = () => { db!.close(); reject(toError(req.error, 'Get runs request failed')); };
      } catch (err) {
        db!.close();
        reject(toError(err, 'Get runs failed'));
      }
    });
  } catch (err) {
    db?.close();
    throw toError(err, 'Get runs failed');
  }
}

export async function clearRuns(): Promise<void> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDB();
    return new Promise((resolve, reject) => {
      try {
        const tx = db!.transaction(RUNS, 'readwrite');
        tx.objectStore(RUNS).clear();
        tx.oncomplete = () => { db!.close(); resolve(); };
        tx.onerror = () => { db!.close(); reject(toError(tx.error, 'Clear runs transaction failed')); };
      } catch (err) {
        db!.close();
        reject(toError(err, 'Clear runs failed'));
      }
    });
  } catch (err) {
    db?.close();
    throw toError(err, 'Clear runs failed');
  }
}

export function generateRunId(): string { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }
