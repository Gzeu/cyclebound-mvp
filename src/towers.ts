import { TowerDefinition, WaveType } from './types';

/**
 * Advanced tower mechanics interface
 */
export interface AdvancedTowerMechanic {
  // Called when tower fires a bullet
  onFire?: (towerId: string, gameState: any) => void;
  // Called when tower's bullet kills an enemy
  onKill?: (towerId: string, enemyId: number, gameState: any) => void;
  // Called when wave changes
  onWaveChange?: (towerId: string, newWave: any, gameState: any) => void;
  // Passive effect that runs every frame
  passiveEffect?: (towerId: string, gameState: any, deltaTime: number) => void;
}

/**
 * Tower state tracking for advanced mechanics
 */
interface TowerState {
  compoundInterestStacks: Map<string, number>; // towerId -> damage stacks
  flashCrashCounters: Map<string, number>; // towerId -> shot counter
  whaleWatcherMarks: Map<string, number>; // towerId -> enemy id
}

const towerState: TowerState = {
  compoundInterestStacks: new Map(),
  flashCrashCounters: new Map(),
  whaleWatcherMarks: new Map()
};

/**
 * Tower Definitions - All available towers in the game
 */
export const TOWER_DEFINITIONS: TowerDefinition[] = [
  // ============================================
  // Basic Towers
  // ============================================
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
    description: 'Fast-firing tower effective against bull waves'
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
    description: 'Heavy damage tower for tanky enemies'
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
    description: 'Area damage tower for high-volatility waves'
  },
  
  // ============================================
  // Candlestick Towers
  // ============================================
  {
    id: 'wick_hunter',
    name: 'Wick Hunter',
    towerType: 'WickHunter',
    baseDamage: 25,
    range: 200,
    fireRate: 0.8,
    powerPointCost: 35,
    farmPointCost: 25,
    requiresNftTowerType: 'WickHunter',
    description: 'Long-range sniper. Bonus damage based on current candle wick-to-body ratio',
    specialMechanic: 'Deals up to +100% damage when candles have large wicks'
  },
  {
    id: 'body_breaker',
    name: 'Body Breaker',
    towerType: 'BodyBreaker',
    baseDamage: 18,
    range: 130,
    fireRate: 1.2,
    powerPointCost: 30,
    farmPointCost: 20,
    requiresNftTowerType: 'BodyBreaker',
    description: 'Area damage scales with candle body size',
    specialMechanic: 'Larger price movements = stronger attacks'
  },
  
  // ============================================
  // Economic Towers
  // ============================================
  {
    id: 'compound_interest',
    name: 'Compound Interest',
    towerType: 'CompoundInterest',
    baseDamage: 12,
    range: 140,
    fireRate: 1.0,
    powerPointCost: 30,
    farmPointCost: 25,
    requiresNftTowerType: 'CompoundInterest',
    description: 'Gains +1% damage per second up to 200%, resets on kill',
    specialMechanic: 'Patience is rewarded with massive damage'
  },
  {
    id: 'liquidity_pool',
    name: 'Liquidity Pool',
    towerType: 'LiquidityPool',
    baseDamage: 8,
    range: 160,
    fireRate: 0.7,
    powerPointCost: 35,
    farmPointCost: 30,
    requiresNftTowerType: 'LiquidityPool',
    description: 'Slows all enemies in range by 30% and generates +1 farm point per second',
    specialMechanic: 'Support tower that provides passive income'
  },
  
  // ============================================
  // Advanced Mechanics Towers
  // ============================================
  {
    id: 'fomo_accelerator',
    name: 'FOMO Accelerator',
    towerType: 'FOMOAccelerator',
    baseDamage: 16,
    range: 120,
    fireRate: 1.0,
    powerPointCost: 25,
    farmPointCost: 20,
    description: '+50% fire rate during bull waves, -30% during bear waves',
    specialMechanic: 'Adapts to market sentiment'
  },
  {
    id: 'flash_crash',
    name: 'Flash Crash',
    towerType: 'FlashCrash',
    baseDamage: 15,
    range: 130,
    fireRate: 1.3,
    powerPointCost: 35,
    farmPointCost: 25,
    requiresNftTowerType: 'FlashCrash',
    description: 'Every 5th shot deals 500% damage and stuns for 0.5s',
    specialMechanic: 'Devastating periodic strikes'
  },
  {
    id: 'whale_watcher',
    name: 'Whale Watcher',
    towerType: 'WhaleWatcher',
    baseDamage: 10,
    range: 180,
    fireRate: 0.5,
    powerPointCost: 40,
    farmPointCost: 30,
    requiresNftTowerType: 'WhaleWatcher',
    description: 'Marks strongest enemy. All towers deal +30% damage to marked target',
    specialMechanic: 'Team-wide damage amplification'
  },
  
  // ============================================
  // Support/Utility Towers
  // ============================================
  {
    id: 'chart_pattern_reader',
    name: 'Chart Pattern Reader',
    towerType: 'ChartPatternReader',
    baseDamage: 5,
    range: 150,
    fireRate: 0.6,
    powerPointCost: 30,
    farmPointCost: 25,
    description: 'Provides +15% farm point multiplier to nearby towers (200px radius)',
    specialMechanic: 'Support tower for farming optimization'
  },
  {
    id: 'order_book',
    name: 'Order Book',
    towerType: 'OrderBook',
    baseDamage: 0,
    range: 100,
    fireRate: 0.0,
    powerPointCost: 45,
    farmPointCost: 35,
    requiresNftTowerType: 'OrderBook',
    description: 'Creates a barrier that completely blocks 3 enemies before breaking',
    specialMechanic: 'Pure defense, no damage'
  }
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

  // If tower requires NFT and player has it, farmPointCost is ignored
  if (tower.requiresNftTowerType && hasNFT) {
    return true;
  }

  // Otherwise, check farm points
  return farmPoints >= tower.farmPointCost;
}

/**
 * Calculate tower damage with all bonuses
 */
export function calculateTowerDamage(
  tower: TowerDefinition,
  towerInstanceId: string,
  currentWaveType: WaveType,
  candleData?: any,
  nftBonuses?: { damageMultiplier: number }
): number {
  let damage = tower.baseDamage;
  
  // Apply NFT bonuses
  if (nftBonuses?.damageMultiplier) {
    damage *= nftBonuses.damageMultiplier;
  }
  
  // Apply tower-specific mechanics
  switch (tower.towerType) {
    case 'WickHunter':
      if (candleData) {
        const wickRatio = calculateWickRatio(candleData);
        damage *= (1 + wickRatio); // Up to 2x damage
      }
      break;
      
    case 'CompoundInterest':
      const stacks = towerState.compoundInterestStacks.get(towerInstanceId) || 0;
      damage *= (1 + stacks * 0.01); // +1% per stack
      break;
      
    case 'BodyBreaker':
      if (candleData) {
        const bodyRatio = calculateBodyRatio(candleData);
        damage *= (1 + bodyRatio * 0.5); // Up to 1.5x damage
      }
      break;
      
    case 'FlashCrash':
      const shotCount = towerState.flashCrashCounters.get(towerInstanceId) || 0;
      if (shotCount % 5 === 4) { // 5th shot
        damage *= 5; // 500% damage
      }
      break;
  }
  
  return Math.floor(damage);
}

/**
 * Calculate fire rate with modifiers
 */
export function calculateFireRate(
  tower: TowerDefinition,
  currentWaveType: WaveType,
  heroClassBonus: number = 1.0
): number {
  let fireRate = tower.fireRate;
  
  // Apply hero class bonus (Ranger)
  fireRate *= heroClassBonus;
  
  // Apply tower-specific mechanics
  if (tower.towerType === 'FOMOAccelerator') {
    if (currentWaveType === 'bull') {
      fireRate *= 1.5; // +50% fire rate
    } else if (currentWaveType === 'bear') {
      fireRate *= 0.7; // -30% fire rate
    }
  }
  
  return fireRate;
}

/**
 * Update compound interest tower stacks
 */
export function updateCompoundInterestStacks(towerInstanceId: string, deltaTime: number): void {
  const currentStacks = towerState.compoundInterestStacks.get(towerInstanceId) || 0;
  const newStacks = Math.min(currentStacks + deltaTime, 200); // Cap at 200%
  towerState.compoundInterestStacks.set(towerInstanceId, newStacks);
}

/**
 * Reset compound interest stacks on kill
 */
export function resetCompoundInterestStacks(towerInstanceId: string): void {
  towerState.compoundInterestStacks.set(towerInstanceId, 0);
}

/**
 * Update flash crash counter
 */
export function updateFlashCrashCounter(towerInstanceId: string): number {
  const currentCount = towerState.flashCrashCounters.get(towerInstanceId) || 0;
  const newCount = (currentCount + 1) % 5;
  towerState.flashCrashCounters.set(towerInstanceId, newCount);
  return newCount;
}

/**
 * Update whale watcher mark
 */
export function updateWhaleWatcherMark(towerInstanceId: string, enemies: any[]): number | null {
  if (enemies.length === 0) return null;
  
  // Find strongest enemy (highest HP)
  const strongest = enemies.reduce((max, enemy) => 
    enemy.hp > max.hp ? enemy : max
  , enemies[0]);
  
  towerState.whaleWatcherMarks.set(towerInstanceId, strongest.id);
  return strongest.id;
}

/**
 * Check if enemy is marked by whale watcher
 */
export function isEnemyMarked(enemyId: number): boolean {
  return Array.from(towerState.whaleWatcherMarks.values()).includes(enemyId);
}

/**
 * Calculate wick ratio from candle data
 */
function calculateWickRatio(candle: any): number {
  const bodySize = Math.abs(candle.close - candle.open);
  const totalRange = candle.high - candle.low;
  const wickSize = totalRange - bodySize;
  
  if (totalRange === 0) return 0;
  return Math.min(wickSize / totalRange, 1.0);
}

/**
 * Calculate body ratio from candle data
 */
function calculateBodyRatio(candle: any): number {
  const bodySize = Math.abs(candle.close - candle.open);
  const totalRange = candle.high - candle.low;
  
  if (totalRange === 0) return 0;
  return Math.min(bodySize / totalRange, 1.0);
}

/**
 * Get tower state for debugging
 */
export function getTowerState(): TowerState {
  return towerState;
}

/**
 * Reset tower state (for new game)
 */
export function resetTowerState(): void {
  towerState.compoundInterestStacks.clear();
  towerState.flashCrashCounters.clear();
  towerState.whaleWatcherMarks.clear();
}
