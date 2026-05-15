import type { GameEntry, GameCategory, GameRecommendation, PerformanceTier, HardwareInfo, CompositeResult } from '@core/types';

export const GAME_CATEGORIES: { key: GameCategory; label: string }[] = [
  { key: 'esports', label: 'eSports' }, { key: 'aaa', label: 'AAA' }, { key: 'indie', label: 'Indie' },
  { key: 'racing', label: 'Racing' }, { key: 'strategy', label: 'Strategy' }, { key: 'survival', label: 'Survival' },
  { key: 'mmo', label: 'MMO' }, { key: 'fighting', label: 'Fighting' }, { key: 'horror', label: 'Horror' },
  { key: 'simulation', label: 'Simulation' }, { key: 'sports', label: 'Sports' },
];

export const gameDatabase: Record<string, GameEntry> = {
  valorant: { id: 'valorant', name: 'Valorant', category: 'esports', description: '5v5 tactical shooter', fpsMultiplier: 2.8, cpuWeight: 0.4, ramRequirement: 4, storageRequirement: 20, releaseYear: 2020, minTier: 'basic', recTier: 'capable' },
  csgo2: { id: 'csgo2', name: 'Counter-Strike 2', category: 'esports', description: 'Competitive FPS', fpsMultiplier: 2.5, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 30, releaseYear: 2023, minTier: 'basic', recTier: 'capable' },
  lol: { id: 'lol', name: 'League of Legends', category: 'esports', description: '5v5 MOBA', fpsMultiplier: 3.0, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 15, releaseYear: 2009, minTier: 'legacy', recTier: 'basic' },
  dota2: { id: 'dota2', name: 'Dota 2', category: 'esports', description: '5v5 MOBA', fpsMultiplier: 2.2, cpuWeight: 0.4, ramRequirement: 4, storageRequirement: 20, releaseYear: 2013, minTier: 'legacy', recTier: 'basic' },
  overwatch2: { id: 'overwatch2', name: 'Overwatch 2', category: 'esports', description: '5v5 hero shooter', fpsMultiplier: 2.0, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2022, minTier: 'capable', recTier: 'strong' },
  rocketleague: { id: 'rocketleague', name: 'Rocket League', category: 'sports', description: 'Vehicular soccer', fpsMultiplier: 2.5, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 20, releaseYear: 2015, minTier: 'legacy', recTier: 'basic' },
  cyberpunk: { id: 'cyberpunk', name: 'Cyberpunk 2077', category: 'aaa', description: 'Open-world RPG', fpsMultiplier: 0.5, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 70, releaseYear: 2020, minTier: 'strong', recTier: 'powerful' },
  eldenring: { id: 'eldenring', name: 'Elden Ring', category: 'aaa', description: 'Action RPG', fpsMultiplier: 0.7, cpuWeight: 0.5, ramRequirement: 12, storageRequirement: 50, releaseYear: 2022, minTier: 'capable', recTier: 'strong' },
  re4: { id: 're4', name: 'Resident Evil 4 Remake', category: 'horror', description: 'Survival horror', fpsMultiplier: 0.8, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  baldursgate3: { id: 'baldursgate3', name: "Baldur's Gate 3", category: 'strategy', description: 'Turn-based RPG', fpsMultiplier: 0.9, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 120, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  hogwarts: { id: 'hogwarts', name: 'Hogwarts Legacy', category: 'aaa', description: 'Open-world action RPG', fpsMultiplier: 0.6, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 85, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },
  starfield: { id: 'starfield', name: 'Starfield', category: 'aaa', description: 'Space RPG', fpsMultiplier: 0.5, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 125, releaseYear: 2023, minTier: 'strong', recTier: 'elite' },
  fortnite: { id: 'fortnite', name: 'Fortnite', category: 'esports', description: 'Battle royale', fpsMultiplier: 2.0, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 30, releaseYear: 2017, minTier: 'basic', recTier: 'capable' },
  apex: { id: 'apex', name: 'Apex Legends', category: 'esports', description: 'Battle royale FPS', fpsMultiplier: 1.8, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },
  gta5: { id: 'gta5', name: 'GTA V', category: 'aaa', description: 'Open-world action', fpsMultiplier: 1.5, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 100, releaseYear: 2015, minTier: 'basic', recTier: 'capable' },
  rdr2: { id: 'rdr2', name: 'Red Dead Redemption 2', category: 'aaa', description: 'Open-world western', fpsMultiplier: 0.7, cpuWeight: 0.5, ramRequirement: 12, storageRequirement: 150, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },
  rust: { id: 'rust', name: 'Rust', category: 'survival', description: 'Survival game', fpsMultiplier: 1.0, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 25, releaseYear: 2018, minTier: 'capable', recTier: 'strong' },
  minecraft: { id: 'minecraft', name: 'Minecraft', category: 'indie', description: 'Sandbox voxel game', fpsMultiplier: 3.5, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 1, releaseYear: 2011, minTier: 'legacy', recTier: 'legacy' },
  terraria: { id: 'terraria', name: 'Terraria', category: 'indie', description: '2D sandbox', fpsMultiplier: 5.0, cpuWeight: 0.2, ramRequirement: 2, storageRequirement: 1, releaseYear: 2011, minTier: 'legacy', recTier: 'legacy' },
  hades2: { id: 'hades2', name: 'Hades II', category: 'indie', description: 'Roguelike action', fpsMultiplier: 3.0, cpuWeight: 0.2, ramRequirement: 8, storageRequirement: 20, releaseYear: 2024, minTier: 'legacy', recTier: 'basic' },
  forzahorizon5: { id: 'forzahorizon5', name: 'Forza Horizon 5', category: 'racing', description: 'Open-world racing', fpsMultiplier: 1.2, cpuWeight: 0.4, ramRequirement: 16, storageRequirement: 110, releaseYear: 2021, minTier: 'capable', recTier: 'strong' },
  wow: { id: 'wow', name: 'World of Warcraft', category: 'mmo', description: 'MMORPG', fpsMultiplier: 2.0, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 80, releaseYear: 2004, minTier: 'basic', recTier: 'capable' },
  ff14: { id: 'ff14', name: 'Final Fantasy XIV', category: 'mmo', description: 'MMORPG', fpsMultiplier: 1.5, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 80, releaseYear: 2013, minTier: 'basic', recTier: 'capable' },
  sf6: { id: 'sf6', name: 'Street Fighter 6', category: 'fighting', description: 'Fighting game', fpsMultiplier: 2.2, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 60, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  tekken8: { id: 'tekken8', name: 'Tekken 8', category: 'fighting', description: 'Fighting game', fpsMultiplier: 1.8, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 80, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  phasmophobia: { id: 'phasmophobia', name: 'Phasmophobia', category: 'horror', description: 'Co-op ghost hunting', fpsMultiplier: 2.5, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 15, releaseYear: 2020, minTier: 'basic', recTier: 'capable' },
  mfs2024: { id: 'mfs2024', name: 'MS Flight Simulator 2024', category: 'simulation', description: 'Flight sim', fpsMultiplier: 0.4, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 50, releaseYear: 2024, minTier: 'strong', recTier: 'elite' },
  cities2: { id: 'cities2', name: 'Cities: Skylines II', category: 'strategy', description: 'City builder', fpsMultiplier: 0.6, cpuWeight: 0.8, ramRequirement: 16, storageRequirement: 60, releaseYear: 2023, minTier: 'strong', recTier: 'elite' },
  helldivers2: { id: 'helldivers2', name: 'Helldivers 2', category: 'survival', description: 'Co-op shooter', fpsMultiplier: 1.0, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 70, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  wukong: { id: 'wukong', name: 'Black Myth: Wukong', category: 'aaa', description: 'Action RPG', fpsMultiplier: 0.5, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 130, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
};

const tierOrder: PerformanceTier[] = ['legacy', 'basic', 'capable', 'strong', 'powerful', 'elite', 'ultra'];

export function findGame(query: string): GameEntry | null {
  const q = query.toLowerCase().trim();
  for (const entry of Object.values(gameDatabase)) {
    if (entry.id === q || entry.name.toLowerCase() === q || entry.name.toLowerCase().includes(q)) return entry;
  }
  return null;
}

export function getGameRecommendation(game: GameEntry, composite: CompositeResult, hardware: HardwareInfo): GameRecommendation {
  const gpuFps = composite.gpu?.avgFps ?? 30;
  const cpuScore = composite.breakdown.cpu;
  const cpuAdj = 1 - (game.cpuWeight * (1 - cpuScore / 2500));
  const ramAdj = Math.min(1, hardware.ram / game.ramRequirement);
  const estimatedFps = Math.round(gpuFps * game.fpsMultiplier * cpuAdj * ramAdj);

  let settings: string, details: string, canRun = true;
  if (estimatedFps >= 120) { settings = 'Ultra'; details = `Excellent. ~${estimatedFps} FPS at max settings.`; }
  else if (estimatedFps >= 60) { settings = 'High'; details = `Smooth. ~${estimatedFps} FPS at high settings.`; }
  else if (estimatedFps >= 30) { settings = 'Medium'; details = `Playable. ~${estimatedFps} FPS at medium.`; }
  else { settings = 'Low'; details = `May struggle. ~${estimatedFps} FPS.`; canRun = estimatedFps >= 15; }

  return { game, estimatedFps, settings, details, canRun };
}

export function getPopularGames(): string[] { return Object.keys(gameDatabase); }
export function getGamesByCategory(category: GameCategory): string[] { return Object.entries(gameDatabase).filter(([, g]) => g.category === category).map(([k]) => k); }
export function meetsTier(systemTier: PerformanceTier, requiredTier: PerformanceTier): boolean { return tierOrder.indexOf(systemTier) >= tierOrder.indexOf(requiredTier); }
