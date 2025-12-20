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
 * Calculate volatility for a candle
 */
function calculateVolatility(candle: OHLCCandle): number {
  return candle.high - candle.low;
}

/**
 * Calculate exponential moving average of volatility
 */
function calculateEMA(values: number[], period: number): number {
  if (values.length === 0) return 0;
  if (values.length < period) period = values.length;
  
  const k = 2 / (period + 1);
  let ema = values[0];
  
  for (let i = 1; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
  }
  
  return ema;
}

/**
 * Calculate volatility percentile (0-100)
 */
function calculateVolatilityPercentile(currentVol: number, previousCandles: OHLCCandle[]): number {
  if (previousCandles.length === 0) return 50;
  
  const volatilities = previousCandles.map(calculateVolatility);
  volatilities.push(currentVol);
  volatilities.sort((a, b) => a - b);
  
  const rank = volatilities.indexOf(currentVol);
  return (rank / volatilities.length) * 100;
}

/**
 * Calculate body-to-wick ratio
 */
function calculateBodyToWickRatio(candle: OHLCCandle): number {
  const bodySize = Math.abs(candle.close - candle.open);
  const totalRange = candle.high - candle.low;
  
  if (totalRange === 0) return 0;
  return bodySize / totalRange;
}

/**
 * Detect candlestick patterns
 */
interface CandlePattern {
  type: 'hammer' | 'shooting_star' | 'engulfing_bull' | 'engulfing_bear' | 'none';
  strength: number; // 0-1
}

function detectCandlePattern(candle: OHLCCandle, previousCandle?: OHLCCandle): CandlePattern {
  const bodySize = Math.abs(candle.close - candle.open);
  const totalRange = candle.high - candle.low;
  const upperWick = candle.high - Math.max(candle.open, candle.close);
  const lowerWick = Math.min(candle.open, candle.close) - candle.low;
  const isBullish = candle.close > candle.open;
  
  // Hammer pattern (bullish reversal)
  if (lowerWick > bodySize * 2 && upperWick < bodySize * 0.3 && !isBullish) {
    return { type: 'hammer', strength: Math.min(lowerWick / bodySize / 3, 1) };
  }
  
  // Shooting star (bearish reversal)
  if (upperWick > bodySize * 2 && lowerWick < bodySize * 0.3 && isBullish) {
    return { type: 'shooting_star', strength: Math.min(upperWick / bodySize / 3, 1) };
  }
  
  // Engulfing patterns (require previous candle)
  if (previousCandle) {
    const prevBodySize = Math.abs(previousCandle.close - previousCandle.open);
    const prevIsBullish = previousCandle.close > previousCandle.open;
    
    // Bullish engulfing
    if (isBullish && !prevIsBullish && 
        candle.open < previousCandle.close && 
        candle.close > previousCandle.open &&
        bodySize > prevBodySize * 1.2) {
      return { type: 'engulfing_bull', strength: Math.min(bodySize / prevBodySize / 2, 1) };
    }
    
    // Bearish engulfing
    if (!isBullish && prevIsBullish && 
        candle.open > previousCandle.close && 
        candle.close < previousCandle.open &&
        bodySize > prevBodySize * 1.2) {
      return { type: 'engulfing_bear', strength: Math.min(bodySize / prevBodySize / 2, 1) };
    }
  }
  
  return { type: 'none', strength: 0 };
}

/**
 * Determine wave type with advanced algorithm
 */
export function determineWaveType(candle: OHLCCandle, previousCandles: OHLCCandle[]): WaveType {
  const { open, high, low, close } = candle;
  const priceChange = (close - open) / open;
  const bodySize = Math.abs(close - open);
  const wickSize = high - low;
  const bodyToWickRatio = calculateBodyToWickRatio(candle);
  
  // Calculate adaptive thresholds
  const volatilities = previousCandles.map(calculateVolatility);
  const avgVolatility = volatilities.length > 0 
    ? volatilities.reduce((a, b) => a + b, 0) / volatilities.length 
    : wickSize;
  const emaVolatility = calculateEMA(volatilities, 5);
  const currentVolatility = calculateVolatility(candle);
  const volPercentile = calculateVolatilityPercentile(currentVolatility, previousCandles);
  
  // Detect candlestick patterns
  const pattern = detectCandlePattern(
    candle, 
    previousCandles.length > 0 ? previousCandles[previousCandles.length - 1] : undefined
  );
  
  // PATTERN-BASED WAVES (highest priority)
  if (pattern.type === 'hammer' && pattern.strength > 0.6) {
    return "bull"; // Strong reversal to bullish
  }
  
  if (pattern.type === 'shooting_star' && pattern.strength > 0.6) {
    return "bear"; // Strong reversal to bearish
  }
  
  if (pattern.type === 'engulfing_bull' && pattern.strength > 0.7) {
    return "volatility"; // Major reversal = high volatility wave
  }
  
  if (pattern.type === 'engulfing_bear' && pattern.strength > 0.7) {
    return "volatility"; // Major reversal = high volatility wave
  }
  
  // VOLATILITY WAVE: High range compared to EMA (using percentile)
  if (volPercentile > 80 && currentVolatility > emaVolatility * 1.8) {
    return "volatility";
  }
  
  // CONSOLIDATION (DOJI): Small body AND low volatility
  if (bodyToWickRatio < 0.25 && Math.abs(priceChange) < 0.001) {
    return "doji";
  }
  
  // WHIPSAW: Small body with large wicks on both sides
  const upperWick = high - Math.max(open, close);
  const lowerWick = Math.min(open, close) - low;
  if (bodyToWickRatio < 0.3 && upperWick > bodySize && lowerWick > bodySize) {
    return "doji"; // Treat whipsaw as doji for MVP
  }
  
  // Adaptive bull/bear thresholds based on recent volatility
  const baseThreshold = 0.002;
  const adaptiveThreshold = baseThreshold * (1 + emaVolatility / avgVolatility * 0.5);
  
  // BULL: Strong upward movement (body-focused)
  if (priceChange > adaptiveThreshold && bodyToWickRatio > 0.4) {
    return "bull";
  }
  
  // BEAR: Strong downward movement (body-focused)
  if (priceChange < -adaptiveThreshold && bodyToWickRatio > 0.4) {
    return "bear";
  }
  
  // BREAKOUT: Large body with strong momentum
  if (bodyToWickRatio > 0.7 && Math.abs(priceChange) > adaptiveThreshold * 1.5) {
    return close > open ? "bull" : "bear";
  }
  
  // Default to doji for indecisive candles
  return "doji";
}

/**
 * Generate wave configurations from BTC candles
 */
export function generateWaveConfigs(candles: OHLCCandle[]): WaveConfig[] {
  const configs: WaveConfig[] = [];

  for (let i = 0; i < candles.length; i++) {
    const waveType = determineWaveType(candles[i], candles.slice(0, i));
    const config = createWaveConfig(i + 1, waveType, candles[i]);
    configs.push(config);
  }

  return configs;
}

/**
 * Create wave configuration based on wave type with candle context
 */
function createWaveConfig(index: number, waveType: WaveType, candle: OHLCCandle): WaveConfig {
  const baseCount = 5 + index * 2; // Progressive difficulty
  const baseHp = 50 + index * 10;
  const baseSpeed = 1.0;
  
  // Use candle data for fine-tuning
  const priceChange = Math.abs((candle.close - candle.open) / candle.open);
  const volatilityFactor = (candle.high - candle.low) / candle.open;
  const momentumMultiplier = 1 + priceChange * 10; // 0.01 change = 10% multiplier
  const volatilityMultiplier = 1 + volatilityFactor * 5;

  switch (waveType) {
    case "bull":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * 1.5 * momentumMultiplier),
        enemyHp: Math.floor(baseHp * 0.7),
        enemySpeed: baseSpeed * 1.3 * (1 + priceChange * 5),
        lootMultiplier: 1.5 * momentumMultiplier
      };

    case "bear":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * 0.6),
        enemyHp: Math.floor(baseHp * 1.5 * momentumMultiplier),
        enemySpeed: baseSpeed * 0.7,
        lootMultiplier: 0.8
      };

    case "doji":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * 0.4),
        enemyHp: baseHp,
        enemySpeed: baseSpeed,
        lootMultiplier: 0.5
      };

    case "volatility":
      return {
        index,
        waveType,
        enemyCount: Math.floor(baseCount * volatilityMultiplier),
        enemyHp: Math.floor(baseHp * 1.8 * volatilityMultiplier),
        enemySpeed: baseSpeed * 1.5 * volatilityMultiplier,
        lootMultiplier: 2.0 * volatilityMultiplier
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

/**
 * Get wave type color for UI display
 */
export function getWaveTypeColor(waveType: WaveType): string {
  const colors: Record<WaveType, string> = {
    bull: '#4caf50',
    bear: '#f44336',
    doji: '#9e9e9e',
    volatility: '#ff9800'
  };
  return colors[waveType];
}

/**
 * Get wave type description for UI
 */
export function getWaveTypeDescription(waveType: WaveType): string {
  const descriptions: Record<WaveType, string> = {
    bull: 'Many fast enemies, high rewards',
    bear: 'Few tanky enemies, low rewards',
    doji: 'Minimal enemies, rest wave',
    volatility: 'Extreme challenge, massive rewards'
  };
  return descriptions[waveType];
}
