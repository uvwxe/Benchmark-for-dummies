# BenchForge

A browser-based PC benchmark that puts your hardware through its paces — GPU, CPU, RAM, and storage. No downloads, no installs, no bloat. Just a browser.
50% made with DeepSeek v4!

## How to Install & Run

```bash
# 1. Clone the repo
git clone https://github.com/uvwxe/Benchmark-for-dummies.git

# 2. Go into the project folder
cd Benchmark-for-dummies

# 3. Install dependencies
npm install

# 4. Start the dev server
npm run dev
```

Open **http://localhost:3000** in your browser. Click **Start Benchmark**.

> **Requirements**: A modern browser with WebGL2 support (Chrome, Firefox, Edge). No backend, no database, no sign-up.

## What It Tests

| Component | What It Measures |
|-----------|-----------------|
| **GPU** | WebGL2 geometry instancing with load ramping and FPS tracking |
| **CPU** | Sieve, matrix, SHA-256, sort, and compression via Web Workers |
| **RAM** | Sequential and random read throughput |
| **Storage** | Sequential read/write and random 4K IOPS via Cache API |

## Features

- **Live FPS chart** while the GPU benchmark runs
- **Game estimates** — 90+ titles with predicted FPS based on your scores
- **3 presets** — Quick (18s), Standard (45s), Extended (95s)
- **PWA** — installable as a desktop app from the browser
- **History** — past results saved locally in IndexedDB
- **Scores & tiers** — see how your rig stacks up (GPU / CPU / RAM / Storage)

## Build for Production

```bash
npm run build    # builds to dist/
npm run preview  # preview the production build locally
```

## Tech Stack

TypeScript + Vite + WebGL2 + Web Workers + Cache API + IndexedDB

## License

MIT
