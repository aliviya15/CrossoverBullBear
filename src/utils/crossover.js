/**
 * Detect EMA crossover signals on closed candles only.
 * Returns a map of candle index -> 'bullish' | 'bearish'
 */
export function detectCrossovers(candles, emaValues) {
  const signals = new Map()

  for (let i = 1; i < candles.length; i += 1) {
    const prev = candles[i - 1]
    const curr = candles[i]
    const prevEma = emaValues[i - 1]
    const currEma = emaValues[i]

    if (!prev.isClosed || !curr.isClosed) continue
    if (prevEma == null || currEma == null) continue

    const prevClose = prev.close
    const currClose = curr.close

    if (prevClose < prevEma && currClose > currEma) {
      signals.set(i, 'bullish')
    } else if (prevClose > prevEma && currClose < currEma) {
      signals.set(i, 'bearish')
    }
  }

  return signals
}

export function formatCrossoverCandle(candle, signal, colors) {
  const isBullishBody = candle.close >= candle.open

  if (signal === 'bullish') {
    return {
      ...candle,
      color: colors.bullishCross,
      borderColor: colors.bullishCross,
      wickColor: colors.bullishCross,
    }
  }

  if (signal === 'bearish') {
    return {
      ...candle,
      color: colors.bearishCross,
      borderColor: colors.bearishCross,
      wickColor: colors.bearishCross,
    }
  }

  if (isBullishBody) {
    return {
      ...candle,
      color: colors.bullish,
      borderColor: colors.bullish,
      wickColor: colors.bullish,
    }
  }

  return {
    ...candle,
    color: colors.bearish,
    borderColor: colors.bearish,
    wickColor: colors.bearish,
  }
}
