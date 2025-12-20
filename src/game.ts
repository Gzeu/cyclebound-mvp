import {
  RunState,
  Enemy,
  Bullet,
  PlacedTower,
  WaveConfig,
  PathPoint,
  GameConfig,
  HeroNFT
} from './types';
import { getTowerDefinition } from './towers';

/**
 * Game Configuration
 */
export const GAME_CONFIG: GameConfig = {
  canvasWidth: 960,
  canvasHeight: 540,
  gridSize: 60,
  initialGold: 50,
  initialLives: 20,
  totalWaves: 10
};

/**
 * Predefined path for enemies
 */
export const PATH: PathPoint[] = [
  { x: 0, y: 270 },
  { x: 200, y: 270 },
  { x: 200, y: 150 },
  { x: 400, y: 150 },
  { x: 400, y: 350 },
  { x: 650, y: 350 },
  { x: 650, y: 200 },
  { x: 960, y: 200 }
];

let nextEnemyId = 0;
let nextBulletId = 0;

/**
 * Initialize a new run state
 */
export function initializeRunState(hero: HeroNFT, waveConfigs: WaveConfig[]): RunState {
  return {
    hero,
    currentWave: 1,
    powerPoints: hero.powerCapacity,
    maxPowerPoints: hero.powerCapacity,
    farmPointsEarned: 0,
    gold: GAME_CONFIG.initialGold,
    lives: GAME_CONFIG.initialLives,
    activeTowers: [],
    enemies: [],
    bullets: [],
    waveConfigs,
    waveActive: false,
    gameOver: false,
    victory: false
  };
}

/**
 * Start the current wave
 */
export function startWave(state: RunState): void {
  if (state.waveActive || state.currentWave > state.waveConfigs.length) {
    return;
  }

  const config = state.waveConfigs[state.currentWave - 1];
  state.waveActive = true;
  state.enemies = spawnEnemies(config);
  
  console.log(`Wave ${state.currentWave} started:`, config.waveType);
}

/**
 * Spawn enemies based on wave configuration
 */
function spawnEnemies(config: WaveConfig): Enemy[] {
  const enemies: Enemy[] = [];
  const spacing = 60; // Pixels between enemies

  for (let i = 0; i < config.enemyCount; i++) {
    const enemy: Enemy = {
      id: nextEnemyId++,
      x: PATH[0].x - (i * spacing),
      y: PATH[0].y,
      hp: config.enemyHp,
      maxHp: config.enemyHp,
      speed: config.enemySpeed,
      pathIndex: 0,
      alive: true,
      lootValue: Math.floor(5 * config.lootMultiplier)
    };
    enemies.push(enemy);
  }

  return enemies;
}

/**
 * Place a tower on the map
 */
export function placeTower(
  state: RunState,
  towerId: string,
  x: number,
  y: number
): boolean {
  const towerDef = getTowerDefinition(towerId);
  if (!towerDef) {
    return false;
  }

  // Check if position is valid (not on path, not too close to other towers)
  if (!isValidTowerPosition(x, y, state.activeTowers)) {
    return false;
  }

  // Check if player can afford
  if (state.powerPoints < towerDef.powerPointCost) {
    return false;
  }

  // Place tower
  const tower: PlacedTower = {
    towerId,
    position: { x, y },
    lastFireTime: 0,
    targetEnemyId: null
  };

  state.activeTowers.push(tower);
  state.powerPoints -= towerDef.powerPointCost;

  console.log(`Tower placed: ${towerDef.name} at (${x}, ${y})`);
  return true;
}

/**
 * Check if tower position is valid
 */
function isValidTowerPosition(
  x: number,
  y: number,
  existingTowers: PlacedTower[]
): boolean {
  const minDistance = 50;

  // Check distance to path
  for (const point of PATH) {
    const dist = distance(x, y, point.x, point.y);
    if (dist < 40) {
      return false; // Too close to path
    }
  }

  // Check distance to other towers
  for (const tower of existingTowers) {
    const dist = distance(x, y, tower.position.x, tower.position.y);
    if (dist < minDistance) {
      return false; // Too close to another tower
    }
  }

  return true;
}

/**
 * Update game state (main game loop)
 */
export function updateGame(state: RunState, deltaTime: number): void {
  if (state.gameOver || !state.waveActive) {
    return;
  }

  const currentTime = Date.now();

  // Update enemies
  updateEnemies(state, deltaTime);

  // Update towers (targeting and firing)
  updateTowers(state, currentTime);

  // Update bullets
  updateBullets(state, deltaTime);

  // Check wave completion
  if (state.enemies.length === 0 && state.waveActive) {
    completeWave(state);
  }

  // Check game over
  if (state.lives <= 0) {
    state.gameOver = true;
    console.log('Game Over!');
  }
}

/**
 * Update enemy positions
 */
function updateEnemies(state: RunState, deltaTime: number): void {
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const enemy = state.enemies[i];
    if (!enemy.alive) {
      continue;
    }

    // Move enemy along path
    const targetPoint = PATH[enemy.pathIndex + 1];
    if (!targetPoint) {
      // Enemy reached the end
      state.lives--;
      state.enemies.splice(i, 1);
      console.log(`Enemy escaped! Lives: ${state.lives}`);
      continue;
    }

    const dx = targetPoint.x - enemy.x;
    const dy = targetPoint.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 5) {
      // Reached waypoint, move to next
      enemy.pathIndex++;
    } else {
      // Move towards waypoint
      const moveDistance = enemy.speed * deltaTime * 60; // Adjust for frame rate
      enemy.x += (dx / dist) * moveDistance;
      enemy.y += (dy / dist) * moveDistance;
    }

    // Remove dead enemies
    if (enemy.hp <= 0) {
      enemy.alive = false;
      state.gold += enemy.lootValue;
      state.farmPointsEarned += Math.floor(enemy.lootValue / 5);
      state.enemies.splice(i, 1);
    }
  }
}

/**
 * Update towers (targeting and firing)
 */
function updateTowers(state: RunState, currentTime: number): void {
  for (const tower of state.activeTowers) {
    const towerDef = getTowerDefinition(tower.towerId);
    if (!towerDef) {
      continue;
    }

    // Find target
    const target = findNearestEnemy(tower.position, towerDef.range, state.enemies);
    tower.targetEnemyId = target ? target.id : null;

    // Fire at target
    if (target && currentTime - tower.lastFireTime >= 1000 / towerDef.fireRate) {
      fireBullet(state, tower, target, towerDef.baseDamage);
      tower.lastFireTime = currentTime;
    }
  }
}

/**
 * Find nearest enemy within range
 */
function findNearestEnemy(
  position: { x: number; y: number },
  range: number,
  enemies: Enemy[]
): Enemy | null {
  let nearest: Enemy | null = null;
  let minDist = range;

  for (const enemy of enemies) {
    if (!enemy.alive) {
      continue;
    }

    const dist = distance(position.x, position.y, enemy.x, enemy.y);
    if (dist < minDist) {
      minDist = dist;
      nearest = enemy;
    }
  }

  return nearest;
}

/**
 * Fire a bullet from tower to enemy
 */
function fireBullet(
  state: RunState,
  tower: PlacedTower,
  target: Enemy,
  damage: number
): void {
  const dx = target.x - tower.position.x;
  const dy = target.y - tower.position.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  const bullet: Bullet = {
    id: nextBulletId++,
    x: tower.position.x,
    y: tower.position.y,
    vx: (dx / dist) * 5, // Bullet speed
    vy: (dy / dist) * 5,
    damage,
    targetEnemyId: target.id
  };

  state.bullets.push(bullet);
}

/**
 * Update bullet positions and check collisions
 */
function updateBullets(state: RunState, deltaTime: number): void {
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const bullet = state.bullets[i];

    // Move bullet
    bullet.x += bullet.vx * deltaTime * 60;
    bullet.y += bullet.vy * deltaTime * 60;

    // Check collision with target
    if (bullet.targetEnemyId !== undefined) {
      const target = state.enemies.find(e => e.id === bullet.targetEnemyId);
      if (target && distance(bullet.x, bullet.y, target.x, target.y) < 10) {
        target.hp -= bullet.damage;
        state.bullets.splice(i, 1);
        continue;
      }
    }

    // Remove bullets out of bounds
    if (
      bullet.x < 0 ||
      bullet.x > GAME_CONFIG.canvasWidth ||
      bullet.y < 0 ||
      bullet.y > GAME_CONFIG.canvasHeight
    ) {
      state.bullets.splice(i, 1);
    }
  }
}

/**
 * Complete current wave
 */
function completeWave(state: RunState): void {
  state.waveActive = false;
  
  // Regenerate some power points
  state.powerPoints = Math.min(
    state.powerPoints + 20,
    state.maxPowerPoints
  );

  // Bonus farm points for wave completion
  const config = state.waveConfigs[state.currentWave - 1];
  state.farmPointsEarned += Math.floor(10 * config.lootMultiplier);

  console.log(`Wave ${state.currentWave} complete!`);

  // Check victory
  if (state.currentWave >= GAME_CONFIG.totalWaves) {
    state.victory = true;
    state.gameOver = true;
    console.log('Victory! All waves completed!');
  } else {
    state.currentWave++;
  }
}

/**
 * Calculate distance between two points
 */
function distance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Save run state to localStorage
 */
export function saveRunState(state: RunState): void {
  const saveData = {
    maxWaveReached: state.currentWave,
    totalFarmPoints: state.farmPointsEarned,
    timestamp: Date.now()
  };
  
  localStorage.setItem('cyclebound_last_run', JSON.stringify(saveData));
}
