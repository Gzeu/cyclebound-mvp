import { TowerDefinition } from './types';

/**
 * Tower Definitions - Available towers in the game
 * Expanded with advanced mechanics and unique abilities
 */
export const TOWER_DEFINITIONS: TowerDefinition[] = [
  // === BASIC TOWERS ===
  {
    id: 'basic',
    name: 'Basic Tower',
    towerType: 'Basic',
    baseDamage: 10,
    range: 120,
    fireRate: 1.0,
    powerPointCost: 10,
    farmPointCost: 0,
    description: 'Standard defense tower with balanced stats'
  },
  
  // === WAVE-SPECIFIC TOWERS ===
  {
    id: 'bull',
    name: 'Bull Tower',
    towerType: 'BullTower',
    baseDamage: 15,
    range: 100,
    fireRate: 1.5,
    powerPointCost: 20,
    farmPointCost: 10,
    requiresNftTowerType: 'BullTower',
    description: '+50% fire rate during bull waves. Fast attacks, lower damage.'
  },
  {
    id: 'bear',
    name: 'Bear Tower',
    towerType: 'BearTower',
    baseDamage: 30,
    range: 150,
    fireRate: 0.5,
    powerPointCost: 25,
    farmPointCost: 15,
    requiresNftTowerType: 'BearTower',
    description: '+50% damage during bear waves. Heavy damage, slow fire rate.'
  },
  {
    id: 'volatility',
    name: 'Volatility Beacon',
    towerType: 'VolatilityBeacon',
    baseDamage: 20,
    range: 180,
    fireRate: 2.0,
    powerPointCost: 30,
    farmPointCost: 20,
    requiresNftTowerType: 'VolatilityBeacon',
    description: 'Area damage, +100% damage during volatility waves.'
  },
  
  // === CANDLESTICK PATTERN TOWERS ===
  {
    id: 'wick_hunter',
    name: 'Wick Hunter',
    towerType: 'WickHunter',
    baseDamage: 8,
    range: 200,
    fireRate: 0.8,
    powerPointCost: 35,
    farmPointCost: 25,
    requiresNftTowerType: 'WickHunter',
    description: 'Long-range sniper. Bonus damage based on current candle\'s wick-to-body ratio (up to +200%).'
  },
  {
    id: 'body_breaker',
    name: 'Body Breaker',
    towerType: 'BodyBreaker',
    baseDamage: 12,
    range: 130,
    fireRate: 1.2,
    powerPointCost: 28,
    farmPointCost: 18,
    requiresNftTowerType: 'BodyBreaker',
    description: 'Area-of-effect tower. Damage scales with candle body size (10-40 dmg).'
  },
  {
    id: 'gap_trader',
    name: 'Gap Trader',
    towerType: 'GapTrader',
    baseDamage: 5,
    range: 110,
    fireRate: 1.5,
    powerPointCost: 40,
    farmPointCost: 30,
    requiresNftTowerType: 'GapTrader',
    description: 'Teleports hit enemy backward 20% on path. Detected price gaps = double knockback.'
  },
  
  // === ECONOMIC TOWERS ===
  {
    id: 'compound_interest',
    name: 'Compound Interest',
    towerType: 'CompoundInterest',
    baseDamage: 8,
    range: 100,
    fireRate: 1.0,
    powerPointCost: 30,
    farmPointCost: 20,
    requiresNftTowerType: 'CompoundInterest',
    description: 'Gains +2% damage per second up to +200%. Resets on kill. High risk, high reward.'
  },
  {
    id: 'stop_loss',
    name: 'Stop Loss',
    towerType: 'StopLoss',
    baseDamage: 15,
    range: 140,
    fireRate: 0.3,
    powerPointCost: 45,
    farmPointCost: 35,
    requiresNftTowerType: 'StopLoss',
    description: 'Targets strongest enemy. When lives drop below 5, deals 500% damage for 10 seconds.'
  },
  {
    id: 'liquidity_pool',
    name: 'Liquidity Pool',
    towerType: 'LiquidityPool',
    baseDamage: 6,
    range: 160,
    fireRate: 1.0,
    powerPointCost: 35,
    farmPointCost: 25,
    requiresNftTowerType: 'LiquidityPool',
    description: 'Slows all enemies in range by 40%. Generates +0.5 farm points per second.'
  },
  
  // === ADVANCED MECHANIC TOWERS ===
  {
    id: 'fomo_accelerator',
    name: 'FOMO Accelerator',
    towerType: 'FOMOAccelerator',
    baseDamage: 12,
    range: 120,
    fireRate: 1.2,
    powerPointCost: 32,
    farmPointCost: 22,
    requiresNftTowerType: 'FOMOAccelerator',
    description: 'Adaptive tower: +50% fire rate during bull waves, -30% during bear waves.'
  },
  {
    id: 'fear_greed',
    name: 'Fear & Greed Index',
    towerType: 'FearGreedIndex',
    baseDamage: 14,
    range: 135,
    fireRate: 1.1,
    powerPointCost: 38,
    farmPointCost: 28,
    requiresNftTowerType: 'FearGreedIndex',
    description: 'Switches between single-target (high enemy count) and AoE (low enemy count) modes.'
  },
  {
    id: 'flash_crash',
    name: 'Flash Crash',
    towerType: 'FlashCrash',
    baseDamage: 10,
    range: 115,
    fireRate: 1.8,
    powerPointCost: 42,
    farmPointCost: 32,
    requiresNftTowerType: 'FlashCrash',
    description: 'Every 5th shot deals 500% damage and stuns for 0.5 seconds. Devastating burst.'
  },
  {
    id: 'whale_watcher',
    name: 'Whale Watcher',
    towerType: 'WhaleWatcher',
    baseDamage: 11,
    range: 125,
    fireRate: 1.0,
    powerPointCost: 36,
    farmPointCost: 26,
    requiresNftTowerType: 'WhaleWatcher',
    description: 'Marks strongest enemy. All sources deal +30% damage to marked target.'
  },
  
  // === SUPPORT/UTILITY TOWERS ===
  {
    id: 'chart_pattern',
    name: 'Chart Pattern Reader',
    towerType: 'ChartPatternReader',
    baseDamage: 7,
    range: 145,
    fireRate: 0.9,
    powerPointCost: 34,
    farmPointCost: 24,
    requiresNftTowerType: 'ChartPatternReader',
    description: 'Grants +15% farm point multiplier to all towers within 200 units. Weak attacks.'
  },
  {
    id: 'order_book',
    name: 'Order Book',
    towerType: 'OrderBook',
    baseDamage: 0,
    range: 100,
    fireRate: 0,
    powerPointCost: 50,
    farmPointCost: 40,
    requiresNftTowerType: 'OrderBook',
    description: 'Creates barrier that completely blocks 3 enemies. Barrier regenerates after wave.'
  },
  {
    id: 'technical_analyst',
    name: 'Technical Analyst',
    towerType: 'TechnicalAnalyst',
    baseDamage: 9,
    range: 130,
    fireRate: 1.0,
    powerPointCost: 40,
    farmPointCost: 30,
    requiresNftTowerType: 'TechnicalAnalyst',
    description: 'Reveals stats for next 2 waves. Provides strategic advantage. Moderate attacks.'
  },
];

/**
 * Get tower definition by ID
 */
export function getTowerDefinition(towerId: string): TowerDefinition | undefined {
  return TOWER_DEFINITIONS.find(t => t.id === towerId);
}

/**
 * Check if player can afford a tower
 */
export function canAffordTower(
  tower: TowerDefinition,
  powerPoints: number,
  farmPoints: number,
  hasNFT: boolean
): boolean {
  if (powerPoints < tower.powerPointCost) {
    return false;
  }

  // If player has NFT, farmPointCost is ignored
  if (hasNFT) {
    return true;
  }

  return farmPoints >= tower.farmPointCost;
}

/**
 * Get towers by category
 */
export function getTowersByCategory(category: 'basic' | 'wave' | 'candle' | 'economic' | 'advanced' | 'support'): TowerDefinition[] {
  const categories: Record<string, string[]> = {
    basic: ['basic'],
    wave: ['bull', 'bear', 'volatility'],
    candle: ['wick_hunter', 'body_breaker', 'gap_trader'],
    economic: ['compound_interest', 'stop_loss', 'liquidity_pool'],
    advanced: ['fomo_accelerator', 'fear_greed', 'flash_crash', 'whale_watcher'],
    support: ['chart_pattern', 'order_book', 'technical_analyst']
  };
  
  const ids = categories[category] || [];
  return ids.map(id => getTowerDefinition(id)).filter(Boolean) as TowerDefinition[];
}

/**
 * Get recommended towers for wave type
 */
export function getRecommendedTowersForWave(waveType: 'bull' | 'bear' | 'doji' | 'volatility'): TowerDefinition[] {
  const recommendations: Record<string, string[]> = {
    bull: ['bull', 'fomo_accelerator', 'liquidity_pool'],
    bear: ['bear', 'stop_loss', 'whale_watcher'],
    doji: ['liquidity_pool', 'chart_pattern', 'technical_analyst'],
    volatility: ['volatility', 'flash_crash', 'wick_hunter']
  };
  
  const ids = recommendations[waveType] || ['basic'];
  return ids.map(id => getTowerDefinition(id)).filter(Boolean) as TowerDefinition[];
}