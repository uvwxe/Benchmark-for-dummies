import type { CompositeResult, GpuResult, CpuResult, RamResult, StorageResult } from '@core/types';
import { tierFromScore } from '@core/types';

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
  const totalScore = Math.min(10000, gpuScore + cpuScore + ramScore + storageScore);
  return {
    totalScore,
    percentile,
    tier: tierFromScore(totalScore),
    breakdown: { gpu: gpuScore, cpu: cpuScore, ram: ramScore, storage: storageScore },
    gpu, cpu, ram, storage,
  };
}
