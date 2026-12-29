import { RunState, WaveConfig } from './types';
import { connectWallet, getWalletState } from './wallet';
import { fetchBTCCandles, generateWaveConfigs } from './btc';
import { initializeRunState, startWave, updateGame, placeTower, saveRunState } from './game';
import { render, drawPlacementGrid } from './render';
import { TOWER_DEFINITIONS, canAffordTower } from './towers';

/**
 * Main Application State
 */
let currentRunState: RunState | null = null;
let selectedTowerId: string | null = null;
let isPaused = false;
let lastFrameTime = 0;
let animationFrameId: number | null = null;

// Canvas elements
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;

/**
 * Initialize the application
 */
function init(): void {
  console.log('🎮 Cyclebound MVP Starting...');

  // Get canvas
  canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
  ctx = canvas.getContext('2d')!;

  // Setup UI event listeners
  setupUIListeners();

  // Show lobby screen
  showScreen('lobbyScreen');
}

/**
 * Setup UI event listeners
 */
function setupUIListeners(): void {
  // Lobby screen
  const connectBtn = document.getElementById('connectWalletBtn');
  connectBtn?.addEventListener('click', handleConnectWallet);

  const startRunBtn = document.getElementById('startRunBtn');
  startRunBtn?.addEventListener('click', handleStartRun);

  // Game screen
  const startWaveBtn = document.getElementById('startWaveBtn');
  startWaveBtn?.addEventListener('click', handleStartWave);

  const pauseBtn = document.getElementById('pauseBtn');
  pauseBtn?.addEventListener('click', handlePause);

  // Tower selection
  const towerButtons = document.querySelectorAll('.tower-button');
  towerButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const towerId = target.dataset.tower;
      if (towerId) {
        selectTower(towerId);
      }
    });
  });

  // Canvas click for tower placement
  canvas.addEventListener('click', handleCanvasClick);
  canvas.addEventListener('mousemove', handleCanvasMouseMove);

  // End screen
  const returnLobbyBtn = document.getElementById('returnLobbyBtn');
  returnLobbyBtn?.addEventListener('click', () => {
    showScreen('lobbyScreen');
    currentRunState = null;
  });
}

/**
 * Handle wallet connection
 */
async function handleConnectWallet(): Promise<void> {
  const btn = document.getElementById('connectWalletBtn') as HTMLButtonElement;
  btn.disabled = true;
  btn.textContent = '🔄 Connecting...';

  try {
    const walletState = await connectWallet();
    
    if (walletState.hero) {
      // Display hero info
      const heroInfo = document.getElementById('heroInfo')!;
      const heroDetails = document.getElementById('heroDetails')!;
      
      heroDetails.innerHTML = `
        <strong>${walletState.hero.race} ${walletState.hero.heroClass}</strong><br>
        Faction: ${walletState.hero.faction}<br>
        Power Rank: ${walletState.hero.powerRank}<br>
        Power Capacity: ${walletState.hero.powerCapacity}
      `;
      
      heroInfo.style.display = 'block';
      
      // Show start button
      const startRunBtn = document.getElementById('startRunBtn')!;
      startRunBtn.style.display = 'block';
      
      btn.textContent = '✅ Connected';
    }
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    btn.disabled = false;
    btn.textContent = '🔗 Connect MultiversX Wallet';
  }
}

/**
 * Handle start run
 */
async function handleStartRun(): Promise<void> {
  const loadingMsg = document.getElementById('loadingMsg')!;
  loadingMsg.style.display = 'block';

  try {
    // Fetch BTC candles
    const candles = await fetchBTCCandles(10);
    const waveConfigs = generateWaveConfigs(candles);

    console.log('Wave configs generated:', waveConfigs);

    // Initialize run state
    const walletState = getWalletState();
    if (!walletState.hero) {
      throw new Error('No hero available');
    }

    currentRunState = initializeRunState(walletState.hero, waveConfigs);

    // Switch to game screen
    showScreen('gameScreen');
    updateHUD();
    
    // Start render loop
    startGameLoop();
  } catch (error) {
    console.error('Failed to start run:', error);
    loadingMsg.textContent = '❌ Failed to load BTC data. Please try again.';
  }
}

/**
 * Handle start wave
 */
function handleStartWave(): void {
  if (!currentRunState || currentRunState.waveActive) {
    return;
  }

  startWave(currentRunState);
  updateHUD();
}

/**
 * Handle pause
 */
function handlePause(): void {
  isPaused = !isPaused;
  const pauseBtn = document.getElementById('pauseBtn')!;
  pauseBtn.textContent = isPaused ? '▶️ Resume' : '⏸️ Pause';
}

/**
 * Select a tower for placement
 */
function selectTower(towerId: string): void {
  selectedTowerId = towerId;
  
  // Update UI
  const towerButtons = document.querySelectorAll('.tower-button');
  towerButtons.forEach(btn => {
    const target = btn as HTMLElement;
    if (target.dataset.tower === towerId) {
      target.classList.add('selected');
    } else {
      target.classList.remove('selected');
    }
  });
}

/**
 * Handle canvas click (tower placement)
 */
function handleCanvasClick(event: MouseEvent): void {
  if (!currentRunState || !selectedTowerId) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // Snap to grid
  const gridSize = 60;
  const snapX = Math.floor(x / gridSize) * gridSize + gridSize / 2;
  const snapY = Math.floor(y / gridSize) * gridSize + gridSize / 2;

  // Try to place tower
  const success = placeTower(currentRunState, selectedTowerId, snapX, snapY);
  
  if (success) {
    updateHUD();
    updateTowerButtons();
  }
}

/**
 * Handle canvas mouse move (show placement preview)
 */
function handleCanvasMouseMove(event: MouseEvent): void {
  if (!selectedTowerId || !currentRunState) {
    return;
  }

  // This could be used to show placement preview
  // For MVP, we skip the preview rendering
}

/**
 * Update HUD elements
 */
function updateHUD(): void {
  if (!currentRunState) {
    return;
  }

  document.getElementById('currentWave')!.textContent = currentRunState.currentWave.toString();
  document.getElementById('powerPoints')!.textContent = currentRunState.powerPoints.toString();
  document.getElementById('farmPoints')!.textContent = currentRunState.farmPointsEarned.toString();
  document.getElementById('gold')!.textContent = currentRunState.gold.toString();
  document.getElementById('lives')!.textContent = currentRunState.lives.toString();

  // Update wave type
  const waveConfig = currentRunState.waveConfigs[currentRunState.currentWave - 1];
  if (waveConfig) {
    const waveTypeEl = document.getElementById('waveType')!;
    waveTypeEl.textContent = waveConfig.waveType.toUpperCase();
    waveTypeEl.className = `wave-type-${waveConfig.waveType}`;
  }
}

/**
 * Update tower button states
 */
function updateTowerButtons(): void {
  if (!currentRunState) {
    return;
  }

  const runState = currentRunState;
  const walletState = getWalletState();
  const towerButtons = document.querySelectorAll('.tower-button');
  
  towerButtons.forEach(btn => {
    const target = btn as HTMLButtonElement;
    const towerId = target.dataset.tower;
    if (!towerId) {
      return;
    }

    const towerDef = TOWER_DEFINITIONS.find(t => t.id === towerId);
    if (!towerDef) {
      return;
    }

    const hasNFT = walletState.towerNFTs.some(nft => nft.towerType === towerDef.towerType);
    const canAfford = canAffordTower(
      towerDef,
      runState.powerPoints,
      runState.farmPointsEarned,
      hasNFT
    );

    target.disabled = !canAfford;
  });
}

/**
 * Main game loop
 */
function gameLoop(timestamp: number): void {
  if (!currentRunState) {
    return;
  }

  const deltaTime = lastFrameTime ? (timestamp - lastFrameTime) / 1000 : 0;
  lastFrameTime = timestamp;

  if (!isPaused) {
    // Update game state
    updateGame(currentRunState, deltaTime);
    updateHUD();
    updateTowerButtons();
  }

  // Render
  render(ctx, currentRunState);

  // Check game over
  if (currentRunState.gameOver) {
    stopGameLoop();
    showEndScreen();
    return;
  }

  // Continue loop
  animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Start the game loop
 */
function startGameLoop(): void {
  lastFrameTime = 0;
  animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Stop the game loop
 */
function stopGameLoop(): void {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

/**
 * Show end screen with statistics
 */
function showEndScreen(): void {
  if (!currentRunState) {
    return;
  }

  // Save run state
  saveRunState(currentRunState);

  // Update end screen
  document.getElementById('finalWave')!.textContent = currentRunState.currentWave.toString();
  document.getElementById('finalFP')!.textContent = currentRunState.farmPointsEarned.toString();
  document.getElementById('finalGold')!.textContent = currentRunState.gold.toString();

  // Wave types summary
  const waveTypeCounts: Record<string, number> = {};
  currentRunState.waveConfigs.slice(0, currentRunState.currentWave).forEach(config => {
    waveTypeCounts[config.waveType] = (waveTypeCounts[config.waveType] || 0) + 1;
  });

  const summaryText = Object.entries(waveTypeCounts)
    .map(([type, count]) => `${type}: ${count}`)
    .join(', ');
  
  document.getElementById('waveSummaryText')!.textContent = summaryText;

  showScreen('endScreen');
}

/**
 * Show a specific screen
 */
function showScreen(screenId: string): void {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(screen => {
    screen.classList.remove('active');
  });

  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
  }
}

// Start the application
init();
