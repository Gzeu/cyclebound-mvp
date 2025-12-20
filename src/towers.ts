import { TowerDefinition } from './types';

/**
 * Tower Definitions - Available towers in the game
 */
export const TOWER_DEFINITIONS: TowerDefinition[] = [
  {
    id: 'basic',
    name: 'Basic Tower',
    towerType: 'Basic',
    baseDamage: 10,
    range: 120,
    fireRate: 1.0, // 1 shot per second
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

  // If player has NFT, farmPointCost is ignored
  if (hasNFT) {
    return true;
  }

  return farmPoints >= tower.farmPointCost;
}
