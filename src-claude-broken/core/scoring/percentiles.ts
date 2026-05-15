const SEED_SCORES = [
  350, 520, 780, 1100, 1350, 1600, 1900, 2200, 2650, 2900,
  3100, 3400, 3800, 4100, 4400, 4650, 4900, 5200, 5500, 5800,
  6100, 6400, 6700, 7000, 7200, 7400, 7600, 7800, 8000, 8200,
  8400, 8600, 8800, 9000, 9200, 9400, 9600, 9800,
  1200, 2500, 3800, 5000, 6200, 7100, 8000, 8700, 9300, 4500,
];

export function computePercentile(score: number, baseline: number[] = SEED_SCORES): number {
  const sorted = [...baseline].sort((a, b) => a - b);
  let count = 0;
  for (const s of sorted) { if (score > s) count++; }
  return Math.round((count / sorted.length) * 100);
}
