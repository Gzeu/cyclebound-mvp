import { OHLCCandle, WaveConfig, WaveType } from './types';

/**
 * Fetch BTC OHLC data from CoinGecko API
 * Returns 10 candles for wave generation
 */
export async function fetchBTCCandles(count: number = 10): Promise<OHLCCandle[]> {
  try {
    // CoinGecko OHLC endpoint (1-day candles, last N days)
    const days = Math.min(count, 90); // CoinGecko limit
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/bitcoin/ohlc?vs_currency=usd&days=${days}`
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data: number[][] = await response.json();
    
    // Transform to OHLCCandle format
    // CoinGecko returns: [timestamp, open, high, low, close]
    const candles: OHLCCandle[] = data.slice(-count).map((item) => ({
      timestamp: item[0],
      open: item[1],
      high: item[2],
      low: item[3],
      close: item[4]
    }));

    return candles;
  } catch (error) {
    console.error('Failed to fetch BTC candles:', error);
    // Return mock data for development
    return generateMockCandles(count);
  }
}

/**
 * Generate mock BTC candles for testing
 */
function generateMockCandles(count: number): OHLCCandle[] {
  const candles: OHLCCandle[] = [];
  let basePrice = 45000;
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const variation = (Math.random() - 0.5) * 2000;
    const open = basePrice;
    const close = basePrice + variation;
    const high = Math.max(open, close) + Math.random() * 500;
    const low = Math.min(open, close) - Math.random() * 500;

    candles.push({
      timestamp: now - (count - i) * 86400000, // 1 day intervals
      open,
      high,
      low,
      close
    });

    basePrice = close;
  }

  return candles;
}

/**
 * Determine wave type from OHLC candle
 */
export function determineWaveType(candle: OHLCCandle, previousCandles: OHLCCandle[]): WaveType {
  const { open, high, low, close } = candle;
  const priceChange = (close - open) / open;
  const bodySize = Math.abs(close - open);
  const wickSize = high - low;

  // Calculate average volatility from previous candles
  let avgVolatility = 0;
  if (previousCandles.length > 0) {
    const volatilities = previousCandles.map(c => c.high - c.low);
    avgVolatility = volatilities.reduce((a, b) => a + b, 0) / volatilities.length;
  }

  // VOLATILITY: High range compared to average
  if (avgVolatility > 0 && wickSize > avgVolatility * 2) {
    return "volatility";
  }

  // DOJI: Small body, indecision
  if (Math.abs(priceChange) < 0.002 && wickSize < open * 0.01) {
    return "doji";
  }

  // BULL: Strong upward movement
  if (priceChange > 0.002) {
    return "bull";
  }

  // BEAR: Strong downward movement
  if (priceChange < -0.002) {
    return "bear";
  }

  // Default to doji for small movements
  return "doji";
}

/**
 * Generate wave configurations from BTC candles
 */
export function generateWaveConfigs(candles: OHLCCandle[]): WaveConfig[] {
  const configs: WaveConfig[] = [];

  for (let i = 0; i < candles.length; i++) {
    const waveType = determineWaveType(candles[i], candles.slice(0, i));
    const config = createWaveConfig(i + 1, waveType);
    configs.push(config);
  }

  return configs;
}

/**
 * Create wave configuration based on wave type
 */
function createWaveConfig(index: number, waveType: WaveType): WaveConfig {
  const baseCount = 5 + index * 2; // Progressive difficulty
  const baseHp = 50 + index * 10;
  const baseSpeed = 1.0;

  switch (waveType) {
    case "bull":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * 1.5), // Many enemies
        enemyHp: Math.floor(baseHp * 0.7), // Low HP
        enemySpeed: baseSpeed * 1.3, // High speed
        lootMultiplier: 1.5 // High rewards
      };

    case "bear":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * 0.6), // Few enemies
        enemyHp: Math.floor(baseHp * 1.5), // High HP
        enemySpeed: baseSpeed * 0.7, // Low speed
        lootMultiplier: 0.8 // Low rewards
      };

    case "doji":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * 0.4), // Very few
        enemyHp: baseHp,
        enemySpeed: baseSpeed,
        lootMultiplier: 0.5 // Minimal rewards
      };

    case "volatility":
      return {
        index,
        waveType,
        enemyCount: baseCount,
        enemyHp: Math.floor(baseHp * 1.8), // Very high HP
        enemySpeed: baseSpeed * 1.5, // Very high speed
        lootMultiplier: 2.0 // Big rewards
      };

    default:
      return {
        index,
        waveType: "doji",
        enemyCount: baseCount,
        enemyHp: baseHp,
        enemySpeed: baseSpeed,
        lootMultiplier: 1.0
      };
  }
}
