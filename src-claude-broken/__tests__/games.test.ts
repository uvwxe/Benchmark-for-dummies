import { describe, it, expect } from 'vitest';
import { findGame, gameDatabase, getGameRecommendation, getPopularGames, getGamesByCategory } from '@core/games';
import type { BenchmarkResult, HardwareInfo } from '@core/types';

const baseResult: BenchmarkResult = {
  avgFps: 60, lowFps: 45, tier: 'smooth',
  verdict: 'Runs Smoothly', message: 'Good', recommendation: 'Medium',
  settings: 'Medium', samples: [],
};

const baseHardware: HardwareInfo = {
  cpu: 'Test', gpu: 'Test', gpuTier: 3, gpuType: 'DISCRETE',
  ram: 16, cores: 8, isMobile: false, screenWidth: 1920, screenHeight: 1080,
};

describe('findGame', () => {
  it('finds a game by key', () => {
    expect(findGame('cyberpunk 2077')?.name).toBe('Cyberpunk 2077');
  });

  it('finds a game by partial match', () => {
    expect(findGame('cyberpunk')?.name).toBe('Cyberpunk 2077');
  });

  it('returns null for unknown game', () => {
    expect(findGame('nonexistent game xyz')).toBeNull();
  });
});

describe('getGameRecommendation', () => {
  it('returns unplayable when FPS below game minimum', () => {
    const game = gameDatabase['cyberpunk 2077'];
    const lowResult: BenchmarkResult = { ...baseResult, avgFps: 20 };
    const rec = getGameRecommendation(game, lowResult, baseHardware, { screenRes: { w: 1920, h: 1080 } });
    expect(rec.performanceLevel).toBe('unplayable');
  });

  it('returns playable or better when FPS is reasonable', () => {
    const game = gameDatabase['valorant'];
    const rec = getGameRecommendation(game, baseResult, baseHardware, { screenRes: { w: 1920, h: 1080 } });
    expect(['playable', 'smooth', 'very-smooth', 'excellent', 'pro']).toContain(rec.performanceLevel);
  });

  it('warns about low RAM', () => {
    const game = gameDatabase['starfield'];
    const lowRam: HardwareInfo = { ...baseHardware, ram: 4 };
    const rec = getGameRecommendation(game, baseResult, lowRam, { screenRes: { w: 1920, h: 1080 } });
    expect(rec.details).toContain('RAM');
  });

  it('never recommends Ultra for Elden Ring on a low-end GPU', () => {
    const game = gameDatabase['elden ring'];
    const lowEndGpu: HardwareInfo = { ...baseHardware, gpuTier: 1 };
    const rec = getGameRecommendation(game, baseResult, lowEndGpu, { screenRes: { w: 1920, h: 1080 } });
    expect(rec.settings).not.toBe('Ultra');
    expect(rec.settings).not.toBe('Ultra + Extras');
    expect(rec.estimatedGameFps).toBeLessThan(game.recommendedFps);
  });

  it('caps estimated FPS for tier 1 GPU with demanding game', () => {
    const game = gameDatabase['cyberpunk 2077'];
    const highBenchResult: BenchmarkResult = { ...baseResult, avgFps: 200 };
    const lowEndGpu: HardwareInfo = { ...baseHardware, gpuTier: 1 };
    const rec = getGameRecommendation(game, highBenchResult, lowEndGpu, { screenRes: { w: 1920, h: 1080 } });
    expect(rec.estimatedGameFps).toBeLessThanOrEqual(25);
  });

  it('caps FPS for tier 2 GPU with demanding game', () => {
    const game = gameDatabase['alan wake 2'];
    const highBenchResult: BenchmarkResult = { ...baseResult, avgFps: 200 };
    const midGpu: HardwareInfo = { ...baseHardware, gpuTier: 2 };
    const rec = getGameRecommendation(game, highBenchResult, midGpu, { screenRes: { w: 1920, h: 1080 } });
    expect(rec.estimatedGameFps).toBeLessThanOrEqual(35);
  });

  it('does not give unrealistic FPS estimates for low-demand games on weak hardware', () => {
    const game = gameDatabase['hollow knight'];
    const weakResult: BenchmarkResult = { ...baseResult, avgFps: 10 };
    const weakHardware: HardwareInfo = { ...baseHardware, gpuTier: 1 };
    const rec = getGameRecommendation(game, weakResult, weakHardware, { screenRes: { w: 1920, h: 1080 } });
    // Even Hollow Knight should not show 100+ FPS if benchmark only got 10 FPS
    expect(rec.estimatedGameFps).toBeLessThanOrEqual(60);
  });

  it('penalizes higher resolutions', () => {
    const game = gameDatabase['cyberpunk 2077'];
    const rec1080 = getGameRecommendation(game, baseResult, baseHardware, { screenRes: { w: 1920, h: 1080 } });
    const rec4k = getGameRecommendation(game, baseResult, baseHardware, { screenRes: { w: 3840, h: 2160 } });
    expect(rec4k.estimatedGameFps).toBeLessThanOrEqual(rec1080.estimatedGameFps);
  });

  it('detects CPU bottleneck', () => {
    const game = gameDatabase['stellaris'];
    const rec = getGameRecommendation(game, baseResult, baseHardware, { cpuScore: 1000, screenRes: { w: 1920, h: 1080 } });
    expect(rec.details).toContain('CPU');
  });

  it('high-end GPU can get excellent/pro for low-demand games', () => {
    const game = gameDatabase['hollow knight'];
    const highResult: BenchmarkResult = { ...baseResult, avgFps: 300 };
    const highEndGpu: HardwareInfo = { ...baseHardware, gpuTier: 3 };
    const rec = getGameRecommendation(game, highResult, highEndGpu, { screenRes: { w: 1920, h: 1080 } });
    expect(['excellent', 'pro']).toContain(rec.performanceLevel);
  });
});

describe('getPopularGames', () => {
  it('returns an array of game keys', () => {
    const keys = getPopularGames();
    expect(keys.length).toBeGreaterThan(0);
    keys.forEach(k => expect(gameDatabase[k]).toBeDefined());
  });
});

describe('getGamesByCategory', () => {
  it('returns all games with category all', () => {
    const keys = getGamesByCategory('all');
    expect(keys.length).toBeGreaterThan(0);
  });

  it('filters by esports category', () => {
    const keys = getGamesByCategory('esports');
    expect(keys.length).toBeGreaterThan(0);
    keys.forEach(k => {
      expect(gameDatabase[k].category).toBe('esports');
    });
  });
});
