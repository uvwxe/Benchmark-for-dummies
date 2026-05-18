import type { HardwareInfo } from '@core/types';

const CACHE_KEY = 'benchforge-hardware-v2';
const CACHE_TTL = 24 * 60 * 60 * 1000;

function getCached(): HardwareInfo | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed._ts > CACHE_TTL) { localStorage.removeItem(CACHE_KEY); return null; }
    delete parsed._ts;
    return parsed as HardwareInfo;
  } catch { return null; }
}

function setCache(hw: HardwareInfo): void {
  try {
    const toSave = { ...hw, _ts: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(toSave));
  } catch { /* ignore */ }
}

async function detectCpuName(): Promise<string> {
  const ua = navigator.userAgent;

  // Try UA string for exact CPU model (works on Safari, some Chromium-based)
  const intelMatch = ua.match(/Intel\s*(?:\(R\)\s*)?(?:Core\s*(?:\(TM\)\s*)?)?([iu]\d[\d-]+\w*)/i);
  if (intelMatch) return `Intel Core ${intelMatch[1]}`;
  const amdMatch = ua.match(/AMD\s*(?:\(R\)\s*)?(Ryzen[\s\w\d-]+)/i);
  if (amdMatch) return `AMD ${amdMatch[1]}`;
  if (/arm|aarch64/i.test(ua)) {
    const appleMatch = ua.match(/Apple\s*(M\d[\s\w]*)/i);
    if (appleMatch) return `Apple ${appleMatch[1]}`;
  }

  // Try Client Hints API for architecture + vendor hints
  try {
    const uaData = (navigator as any).userAgentData;
    if (uaData?.getHighEntropyValues) {
      const hints = await uaData.getHighEntropyValues(['architecture', 'bitness', 'platformVersion']);
      const arch = hints.architecture || 'x64';
      if (uaData.platform === 'macOS') return `Apple ${arch}`;
      return `${arch.toUpperCase()} Processor`;
    }
  } catch { /* ignore */ }

  // Clean fallback — just the arch
  const isARM = /arm|aarch64/i.test(ua);
  const arch = isARM ? 'ARM64' : (/i[3-6]86|Win32|WOW64/i.test(ua) ? 'x86' : 'x64');
  return `${arch} Processor`;
}

export async function detectHardware(forceRefresh = false): Promise<HardwareInfo> {
  // Clear stale cache from any version
  try { localStorage.removeItem('benchforge-hardware'); } catch { /* ignore */ }
  try { localStorage.removeItem('benchforge-hardware-v2'); } catch { /* ignore */ }

  if (!forceRefresh) {
    const cached = getCached();
    if (cached) return cached;
  }

  const gpuModule = await import('@pmndrs/detect-gpu');
  const gpuResult = await gpuModule.getGPUTier();
  const gpuTier = Math.min(gpuResult.tier, 3);
  const gpuName = gpuResult.gpu ?? 'Unknown GPU';

  const cpuName = await detectCpuName();
  let ramGB = (navigator as any).deviceMemory ?? 8;
  let cores = navigator.hardwareConcurrency ?? 4;

  // Clamp RAM
  if (ramGB < 1 || ramGB > 512) ramGB = 8;
  // JS returns 0.25/0.5/1/2/4/8 GB from deviceMemory on some browsers — round up to nearest power-of-2
  if (ramGB < 8 && ramGB > 0) {
    const pow2 = Math.pow(2, Math.ceil(Math.log2(ramGB)));
    if (pow2 >= 2 && pow2 <= 32) ramGB = pow2;
  }
  if (cores < 1 || cores > 256) cores = navigator.hardwareConcurrency ?? 4;

  const hw: HardwareInfo = {
    cpu: cpuName,
    gpu: gpuName,
    gpuTier,
    gpuType: gpuTier >= 2 ? 'discrete' : 'integrated',
    ram: ramGB,
    cores,
    isMobile: /Mobi|Android|iPhone/i.test(navigator.userAgent),
    renderer: gpuResult.gpu ?? undefined,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
  };

  setCache(hw);
  return hw;
}
