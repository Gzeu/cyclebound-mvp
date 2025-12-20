# Cyclebound MVP - Architecture

## System Overview

Cyclebound is a tower defense game with real-time BTC integration and MultiversX NFT support.

## Module Breakdown

### types.ts
Core TypeScript interfaces:
- HeroNFT: Player hero with stats
- TowerNFT: Collectible towers
- Enemy: Game entity with pathing
- Bullet: Projectile system
- WaveConfig: BTC-driven wave config
- RunState: Session state

### btc.ts
Bitcoin market data:
- fetchBTCOHLC(): 10 candlesticks
- generateWaveConfigs(): OHLC to WaveType
- Types: Bull, Bear, Doji, Volatility

### wallet.ts
MultiversX integration:
- connectWallet(): User connection
- readHeroNFT(): Fetch hero
- readTowerNFTs(): Fetch towers

### game.ts
Core game loop:
- GameEngine: State manager
- update(): Per-frame logic
- moveEnemies(): Pathfinding
- fireTowers(): Targeting
- checkCollisions(): Hit detection
- awardPoints(): Rewards

### render.ts
Canvas 2D rendering:
- drawPath(): Map
- drawEnemies(): Sprites
- drawTowers(): Placements
- drawBullets(): Projectiles
- drawHUD(): UI overlay
- 60 FPS target

### towers.ts
Tower system:
- Tower definitions
- Placement logic
- Cost calculations
- NFT bonuses

### utils.ts
Helper functions:
- Math utilities
- Distance/vector math
- Random generation

### main.ts
Application entry:
- Vite entrypoint
- Event handlers
- Game initialization

## Economy System

**Power Points (PP)**
- Initial from hero capacity
- -10-20 per tower
- +1 per 5 kills

**Farm Points (FP)**
- Earned per kill
- Multiplier by wave type
- Persisted locally

## Performance

- Canvas direct rendering
- Max 50 enemies
- Max 20 towers
- 60 FPS target

## APIs

- CoinGecko: BTC OHLC
- MultiversX: NFT read-only

## Future Improvements

- State management (Zustand)
- Asset loading system
- Sound system
- Multiplayer (WebSocket)
- Smart contracts
