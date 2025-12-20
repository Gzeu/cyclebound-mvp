import { RunState, PathPoint } from './types';
import { PATH, GAME_CONFIG } from './game';
import { getTowerDefinition } from './towers';

/**
 * Render the game state to canvas
 */
export function render(ctx: CanvasRenderingContext2D, state: RunState): void {
  // Clear canvas
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);

  // Draw path
  drawPath(ctx, PATH);

  // Draw towers
  drawTowers(ctx, state);

  // Draw enemies
  drawEnemies(ctx, state);

  // Draw bullets
  drawBullets(ctx, state);

  // Draw tower ranges (for selected tower)
  // Could be extended to show range on hover
}

/**
 * Draw the enemy path
 */
function drawPath(ctx: CanvasRenderingContext2D, path: PathPoint[]): void {
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 40;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (let i = 1; i < path.length; i++) {
    ctx.lineTo(path[i].x, path[i].y);
  }
  ctx.stroke();

  // Draw waypoints
  ctx.fillStyle = '#444';
  for (const point of path) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw all towers
 */
function drawTowers(ctx: CanvasRenderingContext2D, state: RunState): void {
  for (const tower of state.activeTowers) {
    const towerDef = getTowerDefinition(tower.towerId);
    if (!towerDef) {
      continue;
    }

    const { x, y } = tower.position;

    // Draw range circle (subtle)
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, towerDef.range, 0, Math.PI * 2);
    ctx.stroke();

    // Draw tower base
    ctx.fillStyle = getTowerColor(towerDef.towerType);
    ctx.fillRect(x - 15, y - 15, 30, 30);

    // Draw tower top
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();

    // Draw targeting line
    if (tower.targetEnemyId !== null) {
      const target = state.enemies.find(e => e.id === tower.targetEnemyId);
      if (target) {
        ctx.strokeStyle = 'rgba(255, 100, 100, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      }
    }
  }
}

/**
 * Get tower color based on type
 */
function getTowerColor(towerType: string): string {
  const colors: Record<string, string> = {
    Basic: '#4fc3f7',
    BullTower: '#4caf50',
    BearTower: '#f44336',
    VolatilityBeacon: '#ff9800'
  };
  return colors[towerType] || '#888';
}

/**
 * Draw all enemies
 */
function drawEnemies(ctx: CanvasRenderingContext2D, state: RunState): void {
  for (const enemy of state.enemies) {
    if (!enemy.alive) {
      continue;
    }

    // Draw enemy body
    ctx.fillStyle = '#e91e63';
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 12, 0, Math.PI * 2);
    ctx.fill();

    // Draw HP bar
    const hpPercent = enemy.hp / enemy.maxHp;
    const barWidth = 24;
    const barHeight = 4;
    const barX = enemy.x - barWidth / 2;
    const barY = enemy.y - 20;

    // Background
    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // HP fill
    ctx.fillStyle = hpPercent > 0.5 ? '#4caf50' : hpPercent > 0.25 ? '#ff9800' : '#f44336';
    ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
  }
}

/**
 * Draw all bullets
 */
function drawBullets(ctx: CanvasRenderingContext2D, state: RunState): void {
  ctx.fillStyle = '#ffeb3b';
  for (const bullet of state.bullets) {
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw grid for tower placement (helper)
 */
export function drawPlacementGrid(ctx: CanvasRenderingContext2D, mouseX: number, mouseY: number): void {
  const gridSize = 60;
  const snapX = Math.floor(mouseX / gridSize) * gridSize + gridSize / 2;
  const snapY = Math.floor(mouseY / gridSize) * gridSize + gridSize / 2;

  // Draw grid highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(snapX - 25, snapY - 25, 50, 50);
}
