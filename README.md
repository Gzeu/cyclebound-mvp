# Cyclebound MVP

**BTC-driven Tower Defense Game with MultiversX NFT Integration**

## Overview

Cyclebound is an innovative web-based tower defense game that combines cryptocurrency market cycles with blockchain gaming mechanics. The game generates dynamic waves based on Bitcoin OHLC candlestick data from CoinGecko.

**Key Features:**
- Wave-based Tower Defense: 10 waves per run
- BTC-Driven Waves: Real-time Bitcoin market data
- MultiversX Integration: Wallet + NFT support
- Economy System: Power Points & Farm Points
- Canvas-based Rendering: Pure TypeScript

## Tech Stack

- **Frontend**: TypeScript + Vite
- **Rendering**: HTML5 Canvas
- **State**: In-memory + localStorage
- **Build**: Vite
- **Blockchain**: MultiversX SDK (read-only)
- **APIs**: CoinGecko, MultiversX RPC

## Installation

```bash
git clone https://github.com/Gzeu/cyclebound-mvp.git
cd cyclebound-mvp
npm install
cp .env.example .env.local
npm run dev
```

Game runs at http://localhost:5173

## Project Structure

```
cyclebound-mvp/
├── src/
│   ├── types.ts           # Game entities & interfaces
│   ├── btc.ts             # BTC data & wave generation
│   ├── wallet.ts          # MultiversX wallet & NFTs
│   ├── game.ts            # Game loop & logic
│   ├── render.ts          # Canvas rendering
│   ├── towers.ts          # Tower definitions
│   ├── utils.ts           # Helper functions
│   └── main.ts            # Entry point
├── public/index.html      # HTML entry
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
├── vite.config.ts         # Vite config
├── .env.example           # Environment template
└── README.md              # This file
```

## Game Mechanics

### Wave Types

**Bull Wave**: Close > Open × 1.002
- Many enemies, low HP, high speed
- Rewards: 3-5x Farm Points

**Bear Wave**: Close < Open × 0.998
- Few enemies, high HP, low speed
- Challenge: Tougher enemies

**Doji Wave**: |Close - Open| / Open < 0.002
- Very few enemies, rest wave
- Minimal loot, regenerate resources

**Volatility Wave**: High - Low ≥ 2× avg volatility
- Moderate count, very high HP/speed
- Massive loot: 5-10x Farm Points

### Economy

**Power Points (PP)**
- Hero resource for tower placement
- Regenerates: +1 PP per 5 kills or after wave

**Farm Points (FP)**
- Progression metric per run
- Earned from kills based on wave type
- Persisted in localStorage

## Configuration

Create `.env.local`:

```env
VITE_MULTIVERSX_NETWORK=devnet
VITE_MULTIVERSX_RPC=https://devnet-api.multiversx.com
VITE_HERO_COLLECTION=CycleboundHeroes
VITE_TOWER_COLLECTION=CycleboundTowers
VITE_COINGECKO_API=https://api.coingecko.com/api/v3
```

## Development

### Scripts

```bash
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview build
```

### Adding Tower Types

1. Update `TowerDefinition` in `types.ts`
2. Add logic in `towers.ts`
3. Update rendering in `render.ts`

### Adjusting Wave Difficulty

Modify thresholds in `btc.ts`:

```typescript
const bull = (close / open - 1) * 100;
if (bull > 0.2) waveType = "bull"; // adjust
```

## Known Limitations (MVP)

- No smart contract write-only (read-only)
- No NFT minting
- No persistent backend
- No multiplayer
- Limited visual effects

## Roadmap

**Phase 1 (MVP)**
- Tower defense mechanics
- BTC wave generation
- MultiversX wallet connection
- Basic economy

**Phase 2**
- Smart contract backend
- NFT minting
- Multiplayer co-op
- Advanced towers
- Leaderboards

**Phase 3**
- Dungeon mode
- Trading system
- NFT interoperability
- Mobile app
- AI companion

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details.

## Support

- Issues: [GitHub Issues](https://github.com/Gzeu/cyclebound-mvp/issues)
- Docs: [MultiversX](https://docs.multiversx.com)

## License

MIT

---

**Status**: Active Development (MVP Phase)
**Last Updated**: December 2025
