# BenchForge

A browser-based PC benchmark that tests your GPU, CPU, RAM, and storage — no downloads, no installs. Just open a browser and run.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Click **Start Benchmark**.

## What It Tests

| Component | What It Measures |
|-----------|-----------------|
| **GPU** | WebGL2 geometry instancing with geometric load ramping, timer queries, FPS tracking |
| **CPU** | Sieve, matrix, SHA-256, sort, and compression tests via Web Workers |
| **RAM** | Sequential/random read throughput and mixed access patterns |
| **Storage** | Sequential read/write speeds and random 4K IOPS via the Cache API |

## Features

- **Real-time visualization** — live FPS chart during GPU benchmark
- **Game compatibility estimates** — 90+ games with FPS predictions based on your scores
- **Preset durations** — Quick (18s), Standard (45s), Extended (95s)
- **PWA support** — installable as a desktop app
- **History tracking** — past results saved to IndexedDB

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # preview the build locally
```

## Tech Stack

- TypeScript
- Vite
- WebGL2 (GPU benchmark)
- Web Workers (CPU/RAM benchmarks)
- Cache API (Storage benchmark)
- IndexedDB (history persistence)

## License

MIT
