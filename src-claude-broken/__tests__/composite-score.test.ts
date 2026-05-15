import { describe, it, expect } from 'vitest';
import { computeFullResult, gpuScoreFromFps } from '@core/composite-score';

describe('gpuScoreFromFps', () => {
  it('returns 0 for 0 FPS', () => {
    expect(gpuScoreFromFps(0)).toBe(0);
  });

  it('returns higher score for higher FPS', () => {
    expect(gpuScoreFromFps(120)).toBeGreaterThan(gpuScoreFromFps(60));
  });

  it('caps at 7500', () => {
    expect(gpuScoreFromFps(500)).toBeLessThanOrEqual(7500);
  });
});

describe('computeFullResult', () => {
  it('computes a total score from all components', () => {
    const result = computeFullResult(3000, 2000, 1000, 500);
    expect(result.totalScore).toBeGreaterThan(0);
  });

  it('returns percentile between 0 and 100', () => {
    const result = computeFullResult(3000, 2000, 1000, 500);
    expect(result.percentile).toBeGreaterThanOrEqual(0);
    expect(result.percentile).toBeLessThanOrEqual(100);
  });

  it('returns tier string', () => {
    const result = computeFullResult(3000, 2000, 1000, 500);
    expect(typeof result.tier).toBe('string');
    expect(result.tier.length).toBeGreaterThan(0);
  });

  it('handles zero scores', () => {
    const result = computeFullResult(0, 0, 0, 0);
    expect(result.totalScore).toBe(0);
  });

  it('stores breakdown as percentages', () => {
    const result = computeFullResult(1000, 2000, 3000, 4000);
    expect(result.breakdown.gpu).toBeGreaterThan(0);
    expect(result.breakdown.cpu).toBeGreaterThan(0);
    expect(result.breakdown.ram).toBeGreaterThan(0);
    expect(result.breakdown.storage).toBeGreaterThan(0);
    const total = result.breakdown.gpu + result.breakdown.cpu + result.breakdown.ram + result.breakdown.storage;
    expect(total).toBe(100);
  });
});
