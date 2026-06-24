/**
 * Exponential Moving Average.
 * Returns null for indices before the EMA is defined.
 */
export function calculateEMA(closes, period) {
  if (closes.length < period) {
    return closes.map(() => null)
  }

  const multiplier = 2 / (period + 1)
  const emaValues = new Array(closes.length).fill(null)

  let sum = 0
  for (let i = 0; i < period; i += 1) {
    sum += closes[i]
  }
  let ema = sum / period
  emaValues[period - 1] = ema

  for (let i = period; i < closes.length; i += 1) {
    ema = (closes[i] - ema) * multiplier + ema
    emaValues[i] = ema
  }

  return emaValues
}
