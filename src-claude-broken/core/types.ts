// ── Hardware ──

export interface HardwareInfo {
  cpu: string;
  gpu: string;
  gpuTier: number;
  gpuType: string;
  ram: number;
  cores: number;
  isMobile: boolean;
  renderer?: string;
  gpuRefFps?: number;
  screenWidth: number;
  screenHeight: number;
}

// ── Performance Tiers ──

export type PerformanceTier = 'legacy' | 'basic' | 'capable' | 'strong' | 'powerful' | 'elite' | 'ultra';

export const TIER_RANGES: { min: number; max: number; tier: PerformanceTier; label: string; color: string }[] = [
  { min: 0, max: 999, tier: 'legacy', label: 'Legacy', color: '#f85149' },
  { min: 1000, max: 2499, tier: 'basic', label: 'Basic', color: '#f85149' },
  { min: 2500, max: 3999, tier: 'capable', label: 'Capable', color: '#d29922' },
  { min: 4000, max: 5499, tier: 'strong', label: 'Strong', color: '#58a6ff' },
  { min: 5500, max: 6999, tier: 'powerful', label: 'Powerful', color: '#39d2c0' },
  { min: 7000, max: 8499, tier: 'elite', label: 'Elite', color: '#3fb950' },
  { min: 8500, max: 10000, tier: 'ultra', label: 'Ultra', color: '#bc8cff' },
];

export function tierFromScore(score: number): PerformanceTier {
  for (const r of TIER_RANGES) {
    if (score >= r.min && score <= r.max) return r.tier;
  }
  return 'legacy';
}

export function tierColor(tier: PerformanceTier): string {
  return TIER_RANGES.find(r => r.tier === tier)?.color ?? '#8b949e';
}

export function tierLabel(tier: PerformanceTier): string {
  return TIER_RANGES.find(r => r.tier === tier)?.label ?? 'Unknown';
}

// ── Benchmark Results ──

export interface GpuBreakdown {
  geometry: number;
  fillRate: number;
  compute: number;
}

export interface CpuBreakdown {
  sieve: number;
  matrix: number;
  sha256: number;
  sort: number;
  compress: number;
}

export interface RamBreakdown {
  seqReadGBps: number;
  randReadGBps: number;
  mixedGBps: number;
}

export interface StorageBreakdown {
  seqWriteMBps: number;
  seqReadMBps: number;
  rand4kReadIops: number;
  rand4kWriteIops: number;
}

export interface GpuResult {
  score: number;
  avgFps: number;
  lowFps: number;
  samples: FpsSample[];
  breakdown: GpuBreakdown;
}

export interface CpuResult {
  score: number;
  breakdown: CpuBreakdown;
  duration: number;
}

export interface RamResult {
  score: number;
  breakdown: RamBreakdown;
  duration: number;
}

export interface StorageResult {
  score: number;
  breakdown: StorageBreakdown;
  duration: number;
}

export interface CompositeResult {
  totalScore: number;
  percentile: number;
  tier: PerformanceTier;
  breakdown: {
    gpu: number;
    cpu: number;
    ram: number;
    storage: number;
  };
  gpu: GpuResult | null;
  cpu: CpuResult | null;
  ram: RamResult | null;
  storage: StorageResult | null;
}

export interface FpsSample {
  time: number;
  fps: number;
}

// ── Orchestrator Events ──

export type BenchPhase = 'idle' | 'gpu' | 'cpu' | 'ram' | 'storage';

export interface BenchStartEvent {
  preset: BenchmarkPreset;
}

export interface PhaseProgressEvent {
  phase: Exclude<BenchPhase, 'idle'>;
  pct: number;
  fps?: number;
  ops?: number;
  throughput?: number;
}

export interface PhaseDoneEvent {
  phase: Exclude<BenchPhase, 'idle'>;
  gpuResult?: GpuResult;
  cpuResult?: CpuResult;
  ramResult?: RamResult;
  storageResult?: StorageResult;
}

export interface BenchCompleteEvent {
  composite: CompositeResult;
  hardware: HardwareInfo;
}

// ── Presets ──

export type BenchmarkPreset = 'quick' | 'standard' | 'extended';

export const PRESETS: Record<BenchmarkPreset, { label: string; gpu: number; cpu: number; ram: number; storage: number }> = {
  quick: { label: 'Quick (18s)', gpu: 8000, cpu: 4000, ram: 3000, storage: 3000 },
  standard: { label: 'Standard (45s)', gpu: 20000, cpu: 10000, ram: 8000, storage: 7000 },
  extended: { label: 'Extended (95s)', gpu: 45000, cpu: 20000, ram: 15000, storage: 15000 },
};

// ── Games ──

export type GameCategory = 'esports' | 'aaa' | 'indie' | 'racing' | 'strategy' | 'survival' | 'mmo' | 'fighting' | 'horror' | 'simulation' | 'sports';

export interface GameEntry {
  id: string;
  name: string;
  category: GameCategory;
  description: string;
  fpsMultiplier: number;
  cpuWeight: number;
  ramRequirement: number;
  storageRequirement: number;
  releaseYear: number;
  minTier: PerformanceTier;
  recTier: PerformanceTier;
}

export interface GameRecommendation {
  game: GameEntry;
  estimatedFps: number;
  settings: string;
  details: string;
  canRun: boolean;
}

// ── Persistence ──

export interface BenchmarkRun {
  id: string;
  date: string;
  hardware: HardwareInfo;
  composite: CompositeResult;
  preset: BenchmarkPreset;
}

export interface BaselineEntry {
  fingerprint: string;
  scores: number[];
  count: number;
}
