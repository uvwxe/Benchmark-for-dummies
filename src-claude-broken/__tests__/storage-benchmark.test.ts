import { describe, it, expect } from 'vitest';
import { detectDiskType } from '@core/storage-benchmark';

describe('detectDiskType', () => {
  it('returns NVMe for throughput > 500 MB/s', () => {
    expect(detectDiskType(800)).toBe('NVMe');
    expect(detectDiskType(501)).toBe('NVMe');
  });

  it('returns SATA SSD for throughput 100-500 MB/s', () => {
    expect(detectDiskType(300)).toBe('SATA SSD');
    expect(detectDiskType(101)).toBe('SATA SSD');
  });

  it('returns HDD for throughput 30-100 MB/s', () => {
    expect(detectDiskType(50)).toBe('HDD');
    expect(detectDiskType(31)).toBe('HDD');
  });

  it('returns Unknown for very low throughput', () => {
    expect(detectDiskType(10)).toBe('Unknown');
    expect(detectDiskType(0)).toBe('Unknown');
  });
});
