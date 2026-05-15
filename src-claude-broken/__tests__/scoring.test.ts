import { describe, it, expect } from 'vitest';
import { calculateResults, getVerdict } from '@core/scoring';
import type { HardwareInfo, FpsSample } from '@core/types';

const baseHardware: HardwareInfo = {
  cpu: 'Test CPU',
  gpu: 'Test GPU',
  gpuTier: 3,
  gpuType: 'DISCRETE',
  ram: 16,
  cores: 8,
  isMobile: false,
  screenWidth: 1920,
  screenHeight: 1080,
};

describe('calculateResults', () => {
  it('returns unplayable for 0 samples', () => {
    const result = calculateResults([], baseHardware);
    expect(result.tier).toBe('unplayable');
    expect(result.avgFps).toBe(0);
  });

  it('calculates average FPS correctly', () => {
    const samples: FpsSample[] = [
      { time: 1, fps: 60 },
      { time: 2, fps: 70 },
      { time: 3, fps: 80 },
    ];
    const result = calculateResults(samples, baseHardware);
    expect(result.avgFps).toBe(70);
  });

  it('calculates 5th percentile low FPS', () => {
    // With 100 samples and 5th percentile, lowIndex = floor(100 * 0.05) = 5
    // Need at least 6 low values (indices 0-5) so that sorted[5] = 10
    const samples: FpsSample[] = Array.from({ length: 100 }, (_, i) => ({
      time: i, fps: i < 6 ? 10 : 60,
    }));
    const result = calculateResults(samples, baseHardware);
    expect(result.lowFps).toBe(10);
  });
});

describe('getVerdict', () => {
  it('returns unplayable for avgFps < 30', () => {
    const v = getVerdict(20, 15, baseHardware);
    expect(v.tier).toBe('unplayable');
  });

  it('returns playable for avgFps 30-44', () => {
    const v = getVerdict(35, 25, baseHardware);
    expect(v.tier).toBe('playable');
  });

  it('returns smooth for avgFps 45-59', () => {
    const v = getVerdict(50, 40, baseHardware);
    expect(v.tier).toBe('smooth');
  });

  it('returns very-smooth for avgFps 60-99', () => {
    const v = getVerdict(80, 60, baseHardware);
    expect(v.tier).toBe('very-smooth');
  });

  it('returns excellent for avgFps 100-143', () => {
    const v = getVerdict(120, 90, baseHardware);
    expect(v.tier).toBe('excellent');
  });

  it('returns pro for avgFps 144+', () => {
    const v = getVerdict(200, 150, baseHardware);
    expect(v.tier).toBe('pro');
  });

  it('overrides settings to Low for gpuTier <= 1', () => {
    const lowTier: HardwareInfo = { ...baseHardware, gpuTier: 1 };
    const v = getVerdict(200, 150, lowTier);
    expect(v.settings).toBe('Low');
  });
});
