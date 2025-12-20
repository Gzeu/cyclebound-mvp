// ============================================
// Core Game Types
// ============================================

export type WaveType = "bull" | "bear" | "doji" | "volatility";

export type Faction = "Bullbound" | "Bearbound";
export type Race = "Human" | "Shardborn" | "Specter";
export type HeroClass = "Vanguard" | "Arcanist" | "Ranger" | "Broker";
export type PowerRank = "Bronze" | "Silver" | "Gold" | "Legend";
export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

// ============================================
// NFT Types
// ============================================

export interface HeroNFT {
  collection: string; // "CycleboundHeroes"
  tokenId: string;
  faction: Faction;
  race: Race;
  heroClass: HeroClass;
  powerRank: PowerRank;
  season: string;
  maxWaveReached?: number;
  badges?: string[];
  powerCapacity: number; // Derived from rank/attributes
  // Enhanced properties
  passiveAbility?: string;
  factionBonus?: string;
  artworkUrl?: string;
}

export interface TowerNFT {
  collection: string; // "CycleboundTowers"
  tokenId: string;
  towerType: string; // "BullTower" | "BearTower" | "VolatilityBeacon" | etc.
  rarity: Rarity;
  // Enhanced properties
  bonusDamage?: number; // Damage multiplier (e.g., 1.2 = +20%)
  bonusRange?: number; // Range multiplier (e.g., 1.1 = +10%)
}

// ============================================
// BTC & Wave Types
// ============================================

export interface OHLCCandle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface WaveConfig {
  index: number; // 1..10
  waveType: WaveType;
  enemyCount: number;
  enemyHp: number;
  enemySpeed: number;
  lootMultiplier: number;
}

// ============================================
// Tower Definitions
// ============================================

export interface TowerDefinition {
  id: string;
  name: string;
  towerType: string;
  baseDamage: number;
  range: number;
  fireRate: number; // Shots per second
  powerPointCost: number;
  farmPointCost: number; // 0 if NFT exists
  requiresNftTowerType?: string; // e.g., "BullTower"
  description: string;
  specialMechanic?: string; // Description of special ability
}

export interface PlacedTower {
  towerId: string;
  position: { x: number; y: number };
  lastFireTime: number;
  targetEnemyId: number | null;
  instanceId?: string; // Unique ID for tracking state
}

// ============================================
// Game Entities
// ============================================

export interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  pathIndex: number;
  alive: boolean;
  lootValue: number;
  // Enhanced properties
  stunned?: boolean;
  stunnedUntil?: number;
  marked?: boolean; // Marked by Whale Watcher
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  targetEnemyId?: number;
  // Enhanced properties
  isFlashCrash?: boolean; // Flash Crash tower special shot
}

// ============================================
// Run State
// ============================================

export interface RunState {
  hero: HeroNFT;
  currentWave: number;
  powerPoints: number;
  maxPowerPoints: number;
  farmPointsEarned: number;
  gold: number;
  lives: number;
  activeTowers: PlacedTower[];
  enemies: Enemy[];
  bullets: Bullet[];
  waveConfigs: WaveConfig[];
  waveActive: boolean;
  gameOver: boolean;
  victory: boolean;
  // Enhanced properties
  currentCandle?: OHLCCandle; // Current BTC candle for mechanics
  killCount?: number; // Total kills this run
}

// ============================================
// Game Configuration
// ============================================

export interface GameConfig {
  canvasWidth: number;
  canvasHeight: number;
  gridSize: number;
  initialGold: number;
  initialLives: number;
  totalWaves: number;
}

// ============================================
// Path Point (for enemy movement)
// ============================================

export interface PathPoint {
  x: number;
  y: number;
}
