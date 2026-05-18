import type { CompositeResult, GpuResult, CpuResult, RamResult, StorageResult } from '@core/types';
import { tierFromScore } from '@core/types';

// New balanced scoring: weights sum to 1.0
const WEIGHTS = { gpu: 0.40, cpu: 0.30, ram: 0.15, storage: 0.15 };

// Max possible per-component scores
const MAX = { gpu: 10000, cpu: 10000, ram: 5000, storage: 3000 };

export function computeComposite(
  gpu: GpuResult | null,
  cpu: CpuResult | null,
  ram: RamResult | null,
  storage: StorageResult | null,
  percentile: number,
): CompositeResult {
  const gpuScore = gpu?.score ?? 0;
  const cpuScore = cpu?.score ?? 0;
  const ramScore = ram?.score ?? 0;
  const storageScore = storage?.score ?? 0;

  // Normalize each to 0-1 and apply weighted sum, scale to 10000
  const gpuNorm = Math.min(1, gpuScore / MAX.gpu);
  const cpuNorm = Math.min(1, cpuScore / MAX.cpu);
  const ramNorm = Math.min(1, ramScore / MAX.ram);
  const storageNorm = Math.min(1, storageScore / MAX.storage);

  const totalScore = Math.min(10000, Math.round(
    (gpuNorm * WEIGHTS.gpu + cpuNorm * WEIGHTS.cpu + ramNorm * WEIGHTS.ram + storageNorm * WEIGHTS.storage) * 10000
  ));

  return {
    totalScore,
    percentile,
    tier: tierFromScore(totalScore),
    breakdown: { gpu: gpuScore, cpu: cpuScore, ram: ramScore, storage: storageScore },
    gpu, cpu, ram, storage,
  };
}
