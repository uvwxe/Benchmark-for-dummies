// Realistic PC benchmark score distribution (200 entries).
// Ranges: low-end laptops ~200-500, mid-range ~1500-3000, gaming ~4000-6000, high-end ~7000-9500
const SEED_SCORES = [
  120, 180, 220, 260, 290, 320, 350, 380, 400, 430,
  450, 480, 500, 520, 550, 570, 590, 620, 640, 660,
  680, 700, 720, 740, 760, 780, 800, 820, 840, 860,
  880, 900, 920, 940, 960, 980, 1000, 1020, 1040, 1060,
  1080, 1100, 1120, 1140, 1160, 1180, 1200, 1250, 1300, 1350,
  1400, 1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850,
  1900, 1950, 2000, 2050, 2100, 2150, 2200, 2250, 2300, 2350,
  2400, 2450, 2500, 2550, 2600, 2650, 2700, 2750, 2800, 2850,
  2900, 2950, 3000, 3100, 3200, 3300, 3400, 3500, 3600, 3700,
  3800, 3900, 4000, 4100, 4200, 4300, 4400, 4500, 4600, 4700,
  4800, 4900, 5000, 5100, 5200, 5300, 5400, 5500, 5600, 5700,
  5800, 5900, 6000, 6100, 6200, 6300, 6400, 6500, 6600, 6700,
  6800, 6900, 7000, 7100, 7200, 7300, 7400, 7500, 7600, 7700,
  7800, 7900, 8000, 8100, 8200, 8300, 8400, 8500, 8600, 8700,
  8800, 8900, 9000, 9100, 9200, 9300, 9400, 9500, 9600, 9700,
  9800, 9900, 200, 300, 450, 600, 850, 1100, 1500, 2200, 3500, 5500,
  7500, 7800, 8200, 8500, 8700, 8900, 9100, 9200, 9300, 9400,
  9500, 9550, 9600, 9650, 9700, 9750, 9800, 9850, 9900, 9950,
  250, 400, 550, 700, 950, 1300, 1800, 2500, 3200, 4200,
  5200, 6200, 7200, 7700, 8300, 8800, 9300, 9600, 9800, 9950,
];

const USER_SCORES_KEY = 'benchforge-percentile-scores';

function getUserScores(): number[] {
  try {
    const raw = localStorage.getItem(USER_SCORES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveUserScore(score: number): void {
  try {
    const scores = getUserScores();
    scores.push(score);
    // Keep last 500 user scores
    if (scores.length > 500) scores.splice(0, scores.length - 500);
    localStorage.setItem(USER_SCORES_KEY, JSON.stringify(scores));
  } catch { /* quota exceeded */ }
}

export function computePercentile(score: number, baseline: number[] = SEED_SCORES): number {
  const userScores = getUserScores();
  const allScores = [...baseline, ...userScores];
  const sorted = [...allScores].sort((a, b) => a - b);
  let count = 0;
  for (const s of sorted) { if (score > s) count++; }
  return Math.round((count / sorted.length) * 100);
}

export { saveUserScore };
