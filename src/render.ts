import { RunState, PathPoint, WaveType } from './types';
import { PATH, GAME_CONFIG } from './game';
import { getTowerDefinition } from './towers';
import { getWaveTypeColor, getWaveTypeDescription } from './btc';

// ============================================
// Particle System
// ============================================

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
}

const particles: Particle[] = [];

export function createExplosion(x: number, y: number, color: string = '#ff9800', count: number = 10): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 2 + Math.random() * 3;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 60,
      maxLife: 60,
      size: 3 + Math.random() * 4,
      color,
      alpha: 1
    });
  }
}

export function createHitEffect(x: number, y: number): void {
  for (let i = 0; i < 5; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 2;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 30,
      maxLife: 30,
      size: 2 + Math.random() * 3,
      color: '#ffeb3b',
      alpha: 1
    });
  }
}

export function createTrailParticle(x: number, y: number, color: string = '#ffeb3b'): void {
  particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    life: 15,
    maxLife: 15,
    size: 3,
    color,
    alpha: 0.8
  });
}

function updateParticles(): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.1; // Gravity
    p.life--;
    p.alpha = p.life / p.maxLife;
    
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles(ctx: CanvasRenderingContext2D): void {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================
// Main Render Function
// ============================================

/**
 * Render the game state to canvas
 */
export function render(ctx: CanvasRenderingContext2D, state: RunState): void {
  // Clear canvas with gradient background
  drawBackground(ctx);

  // Draw path
  drawPath(ctx, PATH);

  // Draw towers
  drawTowers(ctx, state);

  // Draw enemies
  drawEnemies(ctx, state);

  // Draw bullets
  drawBullets(ctx, state);
  
  // Draw particles
  updateParticles();
  drawParticles(ctx);

  // Draw HUD
  drawHUD(ctx, state);
  
  // Draw wave indicator
  if (state.waveActive) {
    drawWaveIndicator(ctx, state);
  }
}

/**
 * Draw gradient background
 */
function drawBackground(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.canvasHeight);
  gradient.addColorStop(0, '#0a0e27');
  gradient.addColorStop(1, '#1a1a2e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
  
  // Add subtle grid pattern
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  
  for (let x = 0; x < GAME_CONFIG.canvasWidth; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_CONFIG.canvasHeight);
    ctx.stroke();
  }
  
  for (let y = 0; y < GAME_CONFIG.canvasHeight; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_CONFIG.canvasWidth, y);
    ctx.stroke();
  }
}

/**
 * Draw the enemy path with glow effect
 */
function drawPath(ctx: CanvasRenderingContext2D, path: PathPoint[]): void {
  // Draw glow
  ctx.shadowColor = '#333';
  ctx.shadowBlur = 20;
  ctx.strokeStyle = '#2a2a3e';
  ctx.lineWidth = 44;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (let i = 1; i < path.length; i++) {
    ctx.lineTo(path[i].x, path[i].y);
  }
  ctx.stroke();
  
  // Reset shadow
  ctx.shadowBlur = 0;
  
  // Draw main path
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 40;

  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (let i = 1; i < path.length; i++) {
    ctx.lineTo(path[i].x, path[i].y);
  }
  ctx.stroke();

  // Draw waypoints with pulse effect
  const pulseSize = Math.sin(Date.now() / 200) * 2 + 8;
  for (let i = 0; i < path.length; i++) {
    const point = path[i];
    
    // Outer glow
    ctx.fillStyle = i === 0 ? 'rgba(76, 175, 80, 0.3)' : i === path.length - 1 ? 'rgba(244, 67, 54, 0.3)' : 'rgba(100, 100, 100, 0.3)';
    ctx.beginPath();
    ctx.arc(point.x, point.y, pulseSize + 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Main waypoint
    ctx.fillStyle = i === 0 ? '#4caf50' : i === path.length - 1 ? '#f44336' : '#555';
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw all towers with animations
 */
function drawTowers(ctx: CanvasRenderingContext2D, state: RunState): void {
  for (const tower of state.activeTowers) {
    const towerDef = getTowerDefinition(tower.towerId);
    if (!towerDef) {
      continue;
    }

    const { x, y } = tower.position;

    // Draw range circle with pulse when targeting
    const isTargeting = tower.targetEnemyId !== null;
    const rangeAlpha = isTargeting ? 0.15 + Math.sin(Date.now() / 300) * 0.05 : 0.08;
    ctx.strokeStyle = `rgba(100, 200, 255, ${rangeAlpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, towerDef.range, 0, Math.PI * 2);
    ctx.stroke();

    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 18, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw tower base with glow
    const towerColor = getTowerColor(towerDef.towerType);
    ctx.shadowColor = towerColor;
    ctx.shadowBlur = isTargeting ? 15 : 10;
    ctx.fillStyle = towerColor;
    ctx.fillRect(x - 15, y - 15, 30, 30);
    ctx.shadowBlur = 0;

    // Draw tower top
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = towerColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw targeting line with animation
    if (tower.targetEnemyId !== null) {
      const target = state.enemies.find(e => e.id === tower.targetEnemyId);
      if (target) {
        const alpha = 0.3 + Math.sin(Date.now() / 150) * 0.2;
        ctx.strokeStyle = `rgba(255, 100, 100, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    
    // Draw tower type indicator
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(towerDef.name.slice(0, 1), x, y + 35);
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
    VolatilityBeacon: '#ff9800',
    WickHunter: '#9c27b0',
    CompoundInterest: '#ffd700',
    FOMOAccelerator: '#ff1744',
    WhaleWatcher: '#00bcd4'
  };
  return colors[towerType] || '#888';
}

/**
 * Draw all enemies with health bars and effects
 */
function drawEnemies(ctx: CanvasRenderingContext2D, state: RunState): void {
  for (const enemy of state.enemies) {
    if (!enemy.alive) {
      continue;
    }

    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(enemy.x + 1, enemy.y + 14, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw enemy body with glow
    const enemyColor = getEnemyColor(state);
    ctx.shadowColor = enemyColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = enemyColor;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Draw inner circle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 6, 0, Math.PI * 2);
    ctx.fill();

    // Draw HP bar
    const hpPercent = enemy.hp / enemy.maxHp;
    const barWidth = 24;
    const barHeight = 4;
    const barX = enemy.x - barWidth / 2;
    const barY = enemy.y - 20;

    // Background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);

    // HP fill with gradient
    const hpGradient = ctx.createLinearGradient(barX, barY, barX + barWidth * hpPercent, barY);
    if (hpPercent > 0.5) {
      hpGradient.addColorStop(0, '#4caf50');
      hpGradient.addColorStop(1, '#8bc34a');
    } else if (hpPercent > 0.25) {
      hpGradient.addColorStop(0, '#ff9800');
      hpGradient.addColorStop(1, '#ffc107');
    } else {
      hpGradient.addColorStop(0, '#f44336');
      hpGradient.addColorStop(1, '#e91e63');
    }
    ctx.fillStyle = hpGradient;
    ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
  }
}

/**
 * Get enemy color based on current wave type
 */
function getEnemyColor(state: RunState): string {
  if (state.waveConfigs.length === 0) return '#e91e63';
  const currentWaveType = state.waveConfigs[state.currentWave - 1]?.waveType;
  return getWaveTypeColor(currentWaveType || 'doji');
}

/**
 * Draw all bullets with trails
 */
function drawBullets(ctx: CanvasRenderingContext2D, state: RunState): void {
  for (const bullet of state.bullets) {
    // Create trail particle
    if (Math.random() > 0.7) {
      createTrailParticle(bullet.x, bullet.y, '#ffeb3b');
    }
    
    // Draw bullet glow
    ctx.shadowColor = '#ffeb3b';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Draw bullet core
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw HUD with game stats
 */
function drawHUD(ctx: CanvasRenderingContext2D, state: RunState): void {
  const padding = 15;
  const boxWidth = 200;
  const boxHeight = 120;
  
  // Draw semi-transparent panel
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(padding, padding, boxWidth, boxHeight);
  
  // Draw border
  ctx.strokeStyle = '#4fc3f7';
  ctx.lineWidth = 2;
  ctx.strokeRect(padding, padding, boxWidth, boxHeight);
  
  // Draw stats
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  
  let yOffset = padding + 25;
  const lineHeight = 20;
  
  ctx.fillText(`Wave: ${state.currentWave}/${state.waveConfigs.length}`, padding + 10, yOffset);
  yOffset += lineHeight;
  
  ctx.fillText(`Power: ${state.powerPoints}/${state.maxPowerPoints}`, padding + 10, yOffset);
  yOffset += lineHeight;
  
  ctx.fillText(`Farm: ${state.farmPointsEarned}`, padding + 10, yOffset);
  yOffset += lineHeight;
  
  ctx.fillText(`Lives: ${state.lives}`, padding + 10, yOffset);
  
  // Lives indicator with hearts
  ctx.fillStyle = '#f44336';
  for (let i = 0; i < state.lives; i++) {
    ctx.beginPath();
    ctx.arc(padding + 80 + i * 15, yOffset - 5, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw wave type indicator
 */
function drawWaveIndicator(ctx: CanvasRenderingContext2D, state: RunState): void {
  if (state.waveConfigs.length === 0) return;
  
  const currentWave = state.waveConfigs[state.currentWave - 1];
  if (!currentWave) return;
  
  const centerX = GAME_CONFIG.canvasWidth / 2;
  const topY = 30;
  
  // Draw wave type badge
  const badgeWidth = 250;
  const badgeHeight = 50;
  
  // Background
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(centerX - badgeWidth / 2, topY, badgeWidth, badgeHeight);
  
  // Border with wave color
  const waveColor = getWaveTypeColor(currentWave.waveType);
  ctx.strokeStyle = waveColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(centerX - badgeWidth / 2, topY, badgeWidth, badgeHeight);
  
  // Wave type text
  ctx.fillStyle = waveColor;
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(currentWave.waveType.toUpperCase(), centerX, topY + 25);
  
  // Description
  ctx.fillStyle = '#fff';
  ctx.font = '12px monospace';
  ctx.fillText(getWaveTypeDescription(currentWave.waveType), centerX, topY + 42);
}

/**
 * Draw grid for tower placement (helper)
 */
export function drawPlacementGrid(ctx: CanvasRenderingContext2D, mouseX: number, mouseY: number, valid: boolean = true): void {
  const gridSize = 60;
  const snapX = Math.floor(mouseX / gridSize) * gridSize + gridSize / 2;
  const snapY = Math.floor(mouseY / gridSize) * gridSize + gridSize / 2;

  // Draw grid highlight with validity color
  ctx.strokeStyle = valid ? 'rgba(76, 175, 80, 0.6)' : 'rgba(244, 67, 54, 0.6)';
  ctx.fillStyle = valid ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)';
  ctx.lineWidth = 3;
  ctx.fillRect(snapX - 25, snapY - 25, 50, 50);
  ctx.strokeRect(snapX - 25, snapY - 25, 50, 50);
}
