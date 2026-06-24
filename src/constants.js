export const CHART_COLORS = {
  bullish: '#22c55e',       // green — normal bullish candle
  bearish: '#ef4444',       // red — normal bearish candle
  bullishCross: '#2563eb',  // blue — bullish EMA crossover candle
  bearishCross: '#f97316',  // orange — bearish EMA crossover candle
  ema: '#9333ea',           // purple — EMA line
  grid: '#1e293b',
  text: '#94a3b8',
  background: '#0b1120',
}

export const EMA_PERIODS = [20, 50, 100, 200]

export const SYMBOLS = [
  { id: 'BTCUSDT', label: 'BTC / USDT' },
  { id: 'ETHUSDT', label: 'ETH / USDT' },
  { id: 'SOLUSDT', label: 'SOL / USDT' },
  { id: 'BNBUSDT', label: 'BNB / USDT' },
]

export const INTERVALS = [
  { id: '1m', label: '1m' },
  { id: '5m', label: '5m' },
  { id: '15m', label: '15m' },
  { id: '1h', label: '1h' },
  { id: '4h', label: '4h' },
  { id: '1d', label: '1d' },
]

export const BINANCE_REST = 'https://api.binance.com/api/v3'
export const BINANCE_WS = 'wss://stream.binance.com:9443/ws'
