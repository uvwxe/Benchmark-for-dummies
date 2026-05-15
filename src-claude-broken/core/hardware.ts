import type { HardwareInfo } from '@core/types';

export async function detectHardware(): Promise<HardwareInfo> {
  const [gpuResult, sysInfo] = await Promise.all([
    import('@pmndrs/detect-gpu').then(m => m.getGpuRenderer()),
    import('aki-info-detect').then(m => m.getSysInfo().catch(() => null)),
  ]);

  const gpuTier = gpuResult.tier ?? 2;
  const gpuName = gpuResult.renderer ?? 'Unknown GPU';
  let cpuName = 'Unknown CPU';
  let ramGB = 8;
  let cores = navigator.hardwareConcurrency ?? 4;

  if (sysInfo && typeof sysInfo === 'object') {
    const s = sysInfo as Record<string, unknown>;
    if (s.cpu && typeof s.cpu === 'string') cpuName = s.cpu;
    if (s.ram && typeof s.ram === 'number') ramGB = Math.round(s.ram / 1024);
    if (s.cores && typeof s.cores === 'number') cores = s.cores;
  }

  return {
    cpu: cpuName, gpu: gpuName, gpuTier,
    gpuType: gpuTier >= 4 ? 'discrete' : 'integrated',
    ram: ramGB, cores,
    isMobile: /Mobi|Android|iPhone/i.test(navigator.userAgent),
    renderer: gpuResult.renderer ?? undefined,
    screenWidth: window.screen.width, screenHeight: window.screen.height,
  };
}
