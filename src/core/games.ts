import type { GameEntry, GameCategory, GameRecommendation, PerformanceTier, HardwareInfo, CompositeResult } from '@core/types';

export const GAME_CATEGORIES: { key: GameCategory; label: string }[] = [
  { key: 'esports', label: 'eSports' }, { key: 'aaa', label: 'AAA' }, { key: 'indie', label: 'Indie' },
  { key: 'racing', label: 'Racing' }, { key: 'strategy', label: 'Strategy' }, { key: 'survival', label: 'Survival' },
  { key: 'mmo', label: 'MMO' }, { key: 'fighting', label: 'Fighting' }, { key: 'horror', label: 'Horror' },
  { key: 'simulation', label: 'Simulation' }, { key: 'sports', label: 'Sports' },
];

// fpsMultiplier calibrated against real-world benchmarks.
// GPU score (0-10000) maps to virtual FPS (30-530).
// CPU-heavy games (cpuWeight >= 0.5) get amplified CPU contribution.
// Formula: gpuVirtFps * sqrt(fpsMultiplier) * 0.85 * cpuFactor * ramAdj = estimated game FPS.
export const gameDatabase: Record<string, GameEntry> = {
  // ── eSports / Competitive (CPU-bound) ──
  valorant: { id: 'valorant', name: 'Valorant', category: 'esports', description: '5v5 tactical shooter', fpsMultiplier: 0.55, cpuWeight: 0.4, ramRequirement: 4, storageRequirement: 20, releaseYear: 2020, minTier: 'basic', recTier: 'capable' },
  csgo2: { id: 'csgo2', name: 'Counter-Strike 2', category: 'esports', description: 'Competitive FPS', fpsMultiplier: 0.45, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 30, releaseYear: 2023, minTier: 'basic', recTier: 'capable' },
  lol: { id: 'lol', name: 'League of Legends', category: 'esports', description: '5v5 MOBA', fpsMultiplier: 0.60, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 15, releaseYear: 2009, minTier: 'legacy', recTier: 'basic' },
  dota2: { id: 'dota2', name: 'Dota 2', category: 'esports', description: '5v5 MOBA', fpsMultiplier: 0.50, cpuWeight: 0.4, ramRequirement: 4, storageRequirement: 20, releaseYear: 2013, minTier: 'legacy', recTier: 'basic' },
  overwatch2: { id: 'overwatch2', name: 'Overwatch 2', category: 'esports', description: '5v5 hero shooter', fpsMultiplier: 0.40, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2022, minTier: 'capable', recTier: 'strong' },
  fortnite: { id: 'fortnite', name: 'Fortnite', category: 'esports', description: 'Battle royale', fpsMultiplier: 0.40, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 30, releaseYear: 2017, minTier: 'basic', recTier: 'capable' },
  apex: { id: 'apex', name: 'Apex Legends', category: 'esports', description: 'Battle royale FPS', fpsMultiplier: 0.35, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },
  r6siege: { id: 'r6siege', name: 'Rainbow Six Siege', category: 'esports', description: 'Tactical FPS with destructible maps', fpsMultiplier: 0.42, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 85, releaseYear: 2015, minTier: 'capable', recTier: 'strong' },
  codwarz: { id: 'codwarz', name: 'Call of Duty: Warzone', category: 'esports', description: 'Battle royale FPS', fpsMultiplier: 0.35, cpuWeight: 0.4, ramRequirement: 12, storageRequirement: 125, releaseYear: 2020, minTier: 'strong', recTier: 'powerful' },
  pubg: { id: 'pubg', name: 'PUBG: Battlegrounds', category: 'esports', description: 'Battle royale survival shooter', fpsMultiplier: 0.33, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 40, releaseYear: 2017, minTier: 'capable', recTier: 'strong' },
  marvelrivals: { id: 'marvelrivals', name: 'Marvel Rivals', category: 'esports', description: '6v6 hero shooter on UE5', fpsMultiplier: 0.30, cpuWeight: 0.4, ramRequirement: 16, storageRequirement: 70, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
  deadlock: { id: 'deadlock', name: 'Deadlock', category: 'esports', description: 'Hero shooter / MOBA hybrid', fpsMultiplier: 0.38, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 35, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  bf2042: { id: 'bf2042', name: 'Battlefield 2042', category: 'esports', description: 'Large-scale multiplayer FPS', fpsMultiplier: 0.25, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 100, releaseYear: 2021, minTier: 'strong', recTier: 'powerful' },
  thefinals: { id: 'thefinals', name: 'The Finals', category: 'esports', description: 'Destruction-heavy arena FPS', fpsMultiplier: 0.30, cpuWeight: 0.5, ramRequirement: 12, storageRequirement: 30, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },

  // ── AAA / Heavy (GPU-demanding) ──
  cyberpunk: { id: 'cyberpunk', name: 'Cyberpunk 2077', category: 'aaa', description: 'Open-world RPG with ray tracing', fpsMultiplier: 0.08, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 70, releaseYear: 2020, minTier: 'strong', recTier: 'powerful' },
  starfield: { id: 'starfield', name: 'Starfield', category: 'aaa', description: 'Space RPG with massive worlds', fpsMultiplier: 0.07, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 125, releaseYear: 2023, minTier: 'strong', recTier: 'elite' },
  wukong: { id: 'wukong', name: 'Black Myth: Wukong', category: 'aaa', description: 'Action RPG with Unreal Engine 5', fpsMultiplier: 0.07, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 130, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
  alanwake2: { id: 'alanwake2', name: 'Alan Wake 2', category: 'aaa', description: 'Survival horror with path tracing', fpsMultiplier: 0.06, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 90, releaseYear: 2023, minTier: 'powerful', recTier: 'elite' },
  stalker2: { id: 'stalker2', name: 'S.T.A.L.K.E.R. 2', category: 'aaa', description: 'Open-world FPS on UE5', fpsMultiplier: 0.07, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 160, releaseYear: 2024, minTier: 'strong', recTier: 'elite' },
  mhwilds: { id: 'mhwilds', name: 'Monster Hunter Wilds', category: 'aaa', description: 'Open-world hunting action RPG', fpsMultiplier: 0.08, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 140, releaseYear: 2025, minTier: 'strong', recTier: 'powerful' },
  dragonsdogma2: { id: 'dragonsdogma2', name: "Dragon's Dogma 2", category: 'aaa', description: 'Open-world action RPG', fpsMultiplier: 0.07, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 80, releaseYear: 2024, minTier: 'strong', recTier: 'elite' },
  ffxvi: { id: 'ffxvi', name: 'Final Fantasy XVI', category: 'aaa', description: 'Action RPG with epic Eikon battles', fpsMultiplier: 0.09, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 170, releaseYear: 2025, minTier: 'strong', recTier: 'elite' },
  kcd2: { id: 'kcd2', name: 'Kingdom Come: Deliverance 2', category: 'aaa', description: 'Medieval open-world RPG on CryEngine', fpsMultiplier: 0.09, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 100, releaseYear: 2025, minTier: 'strong', recTier: 'powerful' },
  swoutlaws: { id: 'swoutlaws', name: 'Star Wars Outlaws', category: 'aaa', description: 'Open-world scoundrel adventure', fpsMultiplier: 0.08, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 70, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
  assassinsshadows: { id: 'assassinsshadows', name: "Assassin's Creed Shadows", category: 'aaa', description: 'Open-world feudal Japan action RPG', fpsMultiplier: 0.09, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 120, releaseYear: 2025, minTier: 'strong', recTier: 'powerful' },
  hogwarts: { id: 'hogwarts', name: 'Hogwarts Legacy', category: 'aaa', description: 'Open-world action RPG', fpsMultiplier: 0.10, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 85, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },
  tlou1: { id: 'tlou1', name: 'The Last of Us Part I', category: 'aaa', description: 'Post-apocalyptic story-driven action', fpsMultiplier: 0.08, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 100, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },
  hfwest: { id: 'hfwest', name: 'Horizon Forbidden West', category: 'aaa', description: 'Open-world machine-hunting RPG', fpsMultiplier: 0.10, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 150, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
  gotushima: { id: 'gotushima', name: 'Ghost of Tsushima', category: 'aaa', description: 'Samurai open-world action', fpsMultiplier: 0.12, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 75, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  gow2018: { id: 'gow2018', name: 'God of War', category: 'aaa', description: 'Norse mythology action epic', fpsMultiplier: 0.15, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 70, releaseYear: 2022, minTier: 'capable', recTier: 'strong' },
  spiderman: { id: 'spiderman', name: 'Spider-Man Remastered', category: 'aaa', description: 'Open-world superhero action', fpsMultiplier: 0.13, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 75, releaseYear: 2022, minTier: 'capable', recTier: 'strong' },
  rdr2: { id: 'rdr2', name: 'Red Dead Redemption 2', category: 'aaa', description: 'Open-world western', fpsMultiplier: 0.12, cpuWeight: 0.5, ramRequirement: 12, storageRequirement: 150, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },
  eldenring: { id: 'eldenring', name: 'Elden Ring', category: 'aaa', description: 'Action RPG with vast open world', fpsMultiplier: 0.12, cpuWeight: 0.5, ramRequirement: 12, storageRequirement: 50, releaseYear: 2022, minTier: 'capable', recTier: 'strong' },
  remnant2: { id: 'remnant2', name: 'Remnant 2', category: 'aaa', description: 'Soulslike action RPG on UE5', fpsMultiplier: 0.14, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 80, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },
  diablo4: { id: 'diablo4', name: 'Diablo IV', category: 'aaa', description: 'Isometric action RPG', fpsMultiplier: 0.20, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 90, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  spacemarine2: { id: 'spacemarine2', name: 'Warhammer 40K: Space Marine 2', category: 'aaa', description: 'Third-person horde combat', fpsMultiplier: 0.10, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 75, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
  deathstranding: { id: 'deathstranding', name: 'Death Stranding', category: 'aaa', description: 'Open-world delivery sci-fi', fpsMultiplier: 0.22, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 80, releaseYear: 2020, minTier: 'capable', recTier: 'strong' },
  doometernal: { id: 'doometernal', name: 'Doom Eternal', category: 'aaa', description: 'Fast-paced demon-slaying FPS', fpsMultiplier: 0.25, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2020, minTier: 'capable', recTier: 'strong' },
  hitman3: { id: 'hitman3', name: 'Hitman 3', category: 'aaa', description: 'Stealth assassination sandbox', fpsMultiplier: 0.18, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 80, releaseYear: 2021, minTier: 'capable', recTier: 'strong' },
  gta5: { id: 'gta5', name: 'GTA V', category: 'aaa', description: 'Open-world action classic', fpsMultiplier: 0.25, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 100, releaseYear: 2015, minTier: 'basic', recTier: 'capable' },

  // ── Racing ──
  forzahorizon5: { id: 'forzahorizon5', name: 'Forza Horizon 5', category: 'racing', description: 'Open-world racing', fpsMultiplier: 0.20, cpuWeight: 0.4, ramRequirement: 16, storageRequirement: 110, releaseYear: 2021, minTier: 'capable', recTier: 'strong' },
  f124: { id: 'f124', name: 'F1 24', category: 'racing', description: 'Formula 1 sim racing', fpsMultiplier: 0.22, cpuWeight: 0.4, ramRequirement: 16, storageRequirement: 100, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  dirtrally2: { id: 'dirtrally2', name: 'DiRT Rally 2.0', category: 'racing', description: 'Off-road rally sim', fpsMultiplier: 0.25, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 100, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },
  acc: { id: 'acc', name: 'Assetto Corsa Competizione', category: 'racing', description: 'GT3 endurance sim racing', fpsMultiplier: 0.18, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 50, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },

  // ── Sports ──
  rocketleague: { id: 'rocketleague', name: 'Rocket League', category: 'sports', description: 'Vehicular soccer', fpsMultiplier: 0.50, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 20, releaseYear: 2015, minTier: 'legacy', recTier: 'basic' },
  fc25: { id: 'fc25', name: 'EA Sports FC 25', category: 'sports', description: 'Football / soccer sim', fpsMultiplier: 0.45, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 100, releaseYear: 2024, minTier: 'basic', recTier: 'capable' },
  nba2k25: { id: 'nba2k25', name: 'NBA 2K25', category: 'sports', description: 'Basketball sim', fpsMultiplier: 0.35, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 150, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },

  // ── Strategy ──
  baldursgate3: { id: 'baldursgate3', name: "Baldur's Gate 3", category: 'strategy', description: 'Turn-based RPG', fpsMultiplier: 0.18, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 120, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  cities2: { id: 'cities2', name: 'Cities: Skylines II', category: 'strategy', description: 'City builder / colony sim', fpsMultiplier: 0.10, cpuWeight: 0.8, ramRequirement: 16, storageRequirement: 60, releaseYear: 2023, minTier: 'strong', recTier: 'elite' },
  civ6: { id: 'civ6', name: 'Civilization VI', category: 'strategy', description: '4X turn-based empire builder', fpsMultiplier: 0.32, cpuWeight: 0.7, ramRequirement: 8, storageRequirement: 15, releaseYear: 2016, minTier: 'basic', recTier: 'capable' },
  twarhammer3: { id: 'twarhammer3', name: 'Total War: Warhammer III', category: 'strategy', description: 'Grand-scale fantasy RTS', fpsMultiplier: 0.14, cpuWeight: 0.7, ramRequirement: 8, storageRequirement: 120, releaseYear: 2022, minTier: 'strong', recTier: 'powerful' },
  aoe4: { id: 'aoe4', name: 'Age of Empires IV', category: 'strategy', description: 'Historical real-time strategy', fpsMultiplier: 0.30, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 50, releaseYear: 2021, minTier: 'capable', recTier: 'strong' },
  poe2: { id: 'poe2', name: 'Path of Exile 2', category: 'strategy', description: 'Isometric action RPG', fpsMultiplier: 0.22, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 100, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },

  // ── Survival / Crafting ──
  rust: { id: 'rust', name: 'Rust', category: 'survival', description: 'Survival game', fpsMultiplier: 0.18, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 25, releaseYear: 2018, minTier: 'capable', recTier: 'strong' },
  helldivers2: { id: 'helldivers2', name: 'Helldivers 2', category: 'survival', description: 'Co-op shooter', fpsMultiplier: 0.18, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 70, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  valheim: { id: 'valheim', name: 'Valheim', category: 'survival', description: 'Viking survival sandbox', fpsMultiplier: 0.25, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 1, releaseYear: 2021, minTier: 'capable', recTier: 'strong' },
  palworld: { id: 'palworld', name: 'Palworld', category: 'survival', description: 'Monster-collecting survival', fpsMultiplier: 0.20, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 40, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  sotf: { id: 'sotf', name: 'Sons of the Forest', category: 'survival', description: 'Cannibal island survival horror', fpsMultiplier: 0.15, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 20, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  enshrouded: { id: 'enshrouded', name: 'Enshrouded', category: 'survival', description: 'Voxel-based survival RPG', fpsMultiplier: 0.12, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 30, releaseYear: 2024, minTier: 'strong', recTier: 'powerful' },
  deeprock: { id: 'deeprock', name: 'Deep Rock Galactic', category: 'survival', description: 'Co-op dwarf mining FPS', fpsMultiplier: 0.42, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 3, releaseYear: 2020, minTier: 'capable', recTier: 'strong' },
  lethalcompany: { id: 'lethalcompany', name: 'Lethal Company', category: 'survival', description: 'Co-op horror scavenging', fpsMultiplier: 0.55, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 1, releaseYear: 2023, minTier: 'basic', recTier: 'capable' },
  tarkov: { id: 'tarkov', name: 'Escape from Tarkov', category: 'survival', description: 'Hardcore extraction shooter', fpsMultiplier: 0.20, cpuWeight: 0.6, ramRequirement: 12, storageRequirement: 35, releaseYear: 2017, minTier: 'strong', recTier: 'powerful' },
  arksa: { id: 'arksa', name: 'ARK: Survival Ascended', category: 'survival', description: 'Dinosaur survival on UE5', fpsMultiplier: 0.06, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 200, releaseYear: 2023, minTier: 'strong', recTier: 'elite' },

  // ── Fighting ──
  sf6: { id: 'sf6', name: 'Street Fighter 6', category: 'fighting', description: 'Fighting game (locked 60)', fpsMultiplier: 0.30, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 60, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  tekken8: { id: 'tekken8', name: 'Tekken 8', category: 'fighting', description: 'Fighting game (locked 60)', fpsMultiplier: 0.28, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 80, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  mk1: { id: 'mk1', name: 'Mortal Kombat 1', category: 'fighting', description: 'Fighting game (locked 60)', fpsMultiplier: 0.28, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 100, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  guiltygear: { id: 'guiltygear', name: 'Guilty Gear Strive', category: 'fighting', description: 'Anime fighting game', fpsMultiplier: 0.40, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 20, releaseYear: 2021, minTier: 'basic', recTier: 'capable' },

  // ── Horror ──
  re4: { id: 're4', name: 'Resident Evil 4 Remake', category: 'horror', description: 'Survival horror', fpsMultiplier: 0.15, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 50, releaseYear: 2023, minTier: 'capable', recTier: 'strong' },
  phasmophobia: { id: 'phasmophobia', name: 'Phasmophobia', category: 'horror', description: 'Co-op ghost hunting', fpsMultiplier: 0.45, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 15, releaseYear: 2020, minTier: 'basic', recTier: 'capable' },
  deadspace: { id: 'deadspace', name: 'Dead Space Remake', category: 'horror', description: 'Sci-fi survival horror on Frostbite', fpsMultiplier: 0.12, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 50, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },
  metroexodus: { id: 'metroexodus', name: 'Metro Exodus', category: 'horror', description: 'Post-apocalyptic FPS', fpsMultiplier: 0.14, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 60, releaseYear: 2019, minTier: 'capable', recTier: 'strong' },
  amnesiabunker: { id: 'amnesiabunker', name: 'Amnesia: The Bunker', category: 'horror', description: 'WW1 survival horror', fpsMultiplier: 0.35, cpuWeight: 0.3, ramRequirement: 8, storageRequirement: 25, releaseYear: 2023, minTier: 'basic', recTier: 'capable' },

  // ── Simulation ──
  mfs2024: { id: 'mfs2024', name: 'MS Flight Simulator 2024', category: 'simulation', description: 'Flight sim', fpsMultiplier: 0.07, cpuWeight: 0.7, ramRequirement: 16, storageRequirement: 50, releaseYear: 2024, minTier: 'strong', recTier: 'elite' },
  farmingsim25: { id: 'farmingsim25', name: 'Farming Simulator 25', category: 'simulation', description: 'Agricultural sandbox sim', fpsMultiplier: 0.28, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 40, releaseYear: 2024, minTier: 'capable', recTier: 'strong' },
  ets2: { id: 'ets2', name: 'Euro Truck Simulator 2', category: 'simulation', description: 'Long-haul trucking sim', fpsMultiplier: 0.45, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 12, releaseYear: 2012, minTier: 'legacy', recTier: 'basic' },
  ksp2: { id: 'ksp2', name: 'Kerbal Space Program 2', category: 'simulation', description: 'Spaceflight physics sandbox', fpsMultiplier: 0.15, cpuWeight: 0.6, ramRequirement: 16, storageRequirement: 45, releaseYear: 2023, minTier: 'strong', recTier: 'powerful' },

  // ── MMO ──
  wow: { id: 'wow', name: 'World of Warcraft', category: 'mmo', description: 'MMORPG', fpsMultiplier: 0.35, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 80, releaseYear: 2004, minTier: 'basic', recTier: 'capable' },
  ff14: { id: 'ff14', name: 'Final Fantasy XIV', category: 'mmo', description: 'MMORPG', fpsMultiplier: 0.30, cpuWeight: 0.4, ramRequirement: 8, storageRequirement: 80, releaseYear: 2013, minTier: 'basic', recTier: 'capable' },
  eso: { id: 'eso', name: 'Elder Scrolls Online', category: 'mmo', description: 'MMORPG', fpsMultiplier: 0.28, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 100, releaseYear: 2014, minTier: 'basic', recTier: 'capable' },
  gw2: { id: 'gw2', name: 'Guild Wars 2', category: 'mmo', description: 'MMORPG', fpsMultiplier: 0.25, cpuWeight: 0.5, ramRequirement: 8, storageRequirement: 70, releaseYear: 2012, minTier: 'basic', recTier: 'capable' },
  newworld: { id: 'newworld', name: 'New World', category: 'mmo', description: 'MMORPG', fpsMultiplier: 0.18, cpuWeight: 0.5, ramRequirement: 16, storageRequirement: 100, releaseYear: 2021, minTier: 'capable', recTier: 'strong' },

  // ── Indie / Lightweight ──
  minecraft: { id: 'minecraft', name: 'Minecraft', category: 'indie', description: 'Sandbox voxel game', fpsMultiplier: 0.70, cpuWeight: 0.3, ramRequirement: 4, storageRequirement: 1, releaseYear: 2011, minTier: 'legacy', recTier: 'legacy' },
  terraria: { id: 'terraria', name: 'Terraria', category: 'indie', description: '2D sandbox', fpsMultiplier: 0.80, cpuWeight: 0.2, ramRequirement: 2, storageRequirement: 1, releaseYear: 2011, minTier: 'legacy', recTier: 'legacy' },
  hades2: { id: 'hades2', name: 'Hades II', category: 'indie', description: 'Roguelike action', fpsMultiplier: 0.55, cpuWeight: 0.2, ramRequirement: 8, storageRequirement: 20, releaseYear: 2024, minTier: 'legacy', recTier: 'basic' },
  stardew: { id: 'stardew', name: 'Stardew Valley', category: 'indie', description: 'Farming life sim', fpsMultiplier: 0.75, cpuWeight: 0.2, ramRequirement: 2, storageRequirement: 1, releaseYear: 2016, minTier: 'legacy', recTier: 'legacy' },
  hollowknight: { id: 'hollowknight', name: 'Hollow Knight', category: 'indie', description: 'Hand-drawn metroidvania', fpsMultiplier: 0.65, cpuWeight: 0.2, ramRequirement: 4, storageRequirement: 9, releaseYear: 2017, minTier: 'legacy', recTier: 'basic' },
  deadcells: { id: 'deadcells', name: 'Dead Cells', category: 'indie', description: 'Pixel-art roguelite action', fpsMultiplier: 0.70, cpuWeight: 0.2, ramRequirement: 2, storageRequirement: 1, releaseYear: 2018, minTier: 'legacy', recTier: 'legacy' },
  vampiresurvivors: { id: 'vampiresurvivors', name: 'Vampire Survivors', category: 'indie', description: 'Minimalist bullet-heaven', fpsMultiplier: 0.75, cpuWeight: 0.2, ramRequirement: 2, storageRequirement: 1, releaseYear: 2022, minTier: 'legacy', recTier: 'legacy' },
  balatro: { id: 'balatro', name: 'Balatro', category: 'indie', description: 'Poker roguelike deckbuilder', fpsMultiplier: 0.80, cpuWeight: 0.2, ramRequirement: 4, storageRequirement: 1, releaseYear: 2024, minTier: 'legacy', recTier: 'legacy' },
  celeste: { id: 'celeste', name: 'Celeste', category: 'indie', description: 'Precision platformer', fpsMultiplier: 0.70, cpuWeight: 0.2, ramRequirement: 2, storageRequirement: 2, releaseYear: 2018, minTier: 'legacy', recTier: 'basic' },
  cuphead: { id: 'cuphead', name: 'Cuphead', category: 'indie', description: 'Hand-drawn run-and-gun', fpsMultiplier: 0.65, cpuWeight: 0.2, ramRequirement: 4, storageRequirement: 4, releaseYear: 2017, minTier: 'legacy', recTier: 'basic' },
  factorio: { id: 'factorio', name: 'Factorio', category: 'indie', description: 'Factory automation sim', fpsMultiplier: 0.60, cpuWeight: 0.6, ramRequirement: 4, storageRequirement: 3, releaseYear: 2020, minTier: 'basic', recTier: 'capable' },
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
  const gpuScore = composite.breakdown.gpu;
  const cpuScore = composite.breakdown.cpu;
  
  // GPU virtual FPS: maps GPU score (0-10000) to virtual FPS (30-530)
  const gpuVirtFps = gpuScore > 0 ? Math.round((gpuScore / 10000) * 500 + 30) : 30;
  
  // CPU contribution: CPU-heavy games (cpuWeight >= 0.5) get a larger CPU factor
  // CPU score is now 0-10000 (rebalanced), normalize to 0-1 and apply cpuWeight
  const cpuNorm = cpuScore > 0 ? Math.min(1, cpuScore / 10000) : 0;
  const cpuFactor = 1.0 + (game.cpuWeight - 0.3) * 1.5 * cpuNorm;
  
  // RAM adjustment: more nuanced, below requirement = heavy penalty
  const ramRatio = hardware.ram > 0 ? hardware.ram / game.ramRequirement : 0.5;
  const ramAdj = ramRatio >= 1.0 ? 1.0 : ramRatio >= 0.75 ? 0.9 : ramRatio >= 0.5 ? 0.7 : 0.4;
  
  // FPS calculation with better CPU weighting
  const scaledMult = Math.sqrt(game.fpsMultiplier) * 0.85;
  const estimatedFps = Math.round(gpuVirtFps * scaledMult * cpuFactor * ramAdj);
  
  // Storage check
  const hasEnoughStorage = hardware.ram * 1024 >= game.storageRequirement; // approximation
  
  let settings: string, details: string, canRun = true;
  if (estimatedFps >= 144) {
    settings = 'Ultra';
    details = `Excellent. ~${estimatedFps} FPS at max settings.`;
  } else if (estimatedFps >= 100) {
    settings = 'High';
    details = `Great. ~${estimatedFps} FPS at high-to-max settings.`;
  } else if (estimatedFps >= 60) {
    settings = 'High';
    details = `Smooth. ~${estimatedFps} FPS at high settings.`;
  } else if (estimatedFps >= 40) {
    settings = 'Medium';
    details = `Playable. ~${estimatedFps} FPS at medium settings.`;
  } else if (estimatedFps >= 25) {
    settings = 'Low';
    details = `May struggle. ~${estimatedFps} FPS at low settings.`;
  } else {
    settings = 'Low';
    details = `Below minimum. ~${estimatedFps} FPS.`;
    canRun = estimatedFps >= 15;
  }

  return { game, estimatedFps, settings, details, canRun };
}

export function getPopularGames(): string[] { return Object.keys(gameDatabase); }
export function getGamesByCategory(category: GameCategory): string[] { return Object.entries(gameDatabase).filter(([, g]) => g.category === category).map(([k]) => k); }
export function meetsTier(systemTier: PerformanceTier, requiredTier: PerformanceTier): boolean { return tierOrder.indexOf(systemTier) >= tierOrder.indexOf(requiredTier); }
