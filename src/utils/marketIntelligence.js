import { calculateEMA } from './ema'
import { detectCrossovers } from './crossover'

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function average(numbers) {
  if (!numbers.length) return 0
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length
}

function stdDev(numbers) {
  if (!numbers.length) return 0
  const mean = average(numbers)
  const variance = average(numbers.map((n) => (n - mean) ** 2))
  return Math.sqrt(variance)
}

function buildSignalStrength(candles, emaValues, index) {
  const current = candles[index]
  const bodySize = Math.abs(current.close - current.open)
  const range = Math.max(0.0000001, current.high - current.low)
  const bodyRatio = bodySize / range

  const windowStart = Math.max(0, index - 20)
  const previousWindow = candles.slice(windowStart, index)
  const averageVolume = average(previousWindow.map((c) => c.volume || 0))
  const volumeRatio = averageVolume > 0 ? current.volume / averageVolume : 1
  const volumeScore = clamp(((volumeRatio - 0.9) / 1.2) * 100, 0, 100)

  const currentEma = emaValues[index] ?? current.close
  const distancePct = Math.abs((current.close - currentEma) / currentEma) * 100
  const distanceScore = clamp((distancePct / 1.6) * 100, 0, 100)

  const momentumBase = candles[Math.max(0, index - 3)]?.close ?? current.open
  const momentumPct = Math.abs((current.close - momentumBase) / momentumBase) * 100
  const momentumScore = clamp((momentumPct / 2.2) * 100, 0, 100)

  const bodyScore = clamp(bodyRatio * 100, 0, 100)

  const score = Math.round(
    bodyScore * 0.3 + volumeScore * 0.25 + distanceScore * 0.2 + momentumScore * 0.25,
  )

  if (score >= 75) return { score, stars: '⭐⭐⭐', label: 'Strong Signal' }
  if (score >= 50) return { score, stars: '⭐⭐', label: 'Medium Signal' }
  return { score, stars: '⭐', label: 'Weak Signal' }
}

function getTrendLabel(candles) {
  const len = candles.length
  if (len < 15) return 'Sideways'
  const start = candles[len - 15].close
  const end = candles[len - 1].close
  const changePct = ((end - start) / start) * 100
  if (changePct > 1) return 'Uptrend'
  if (changePct < -1) return 'Downtrend'
  return 'Sideways'
}

function computeConsensus(candles, enabledPeriods) {
  const closes = candles.map((c) => c.close)
  const lastClose = closes[closes.length - 1]

  const states = enabledPeriods.map((period) => {
    const emaValues = calculateEMA(closes, period)
    const current = emaValues[emaValues.length - 1]
    const previous = emaValues[emaValues.length - 2]
    const slope = current != null && previous != null ? current - previous : 0

    let signal = 'Neutral'
    if (current != null && lastClose > current && slope >= 0) signal = 'Bullish'
    if (current != null && lastClose < current && slope <= 0) signal = 'Bearish'

    return {
      period,
      signal,
      value: current,
      slope,
    }
  })

  const bullishCount = states.filter((s) => s.signal === 'Bullish').length
  const bearishCount = states.filter((s) => s.signal === 'Bearish').length
  const biasScore = bullishCount - bearishCount

  let overallBias = 'Neutral'
  if (biasScore >= 2) overallBias = 'Bullish'
  if (biasScore <= -2) overallBias = 'Bearish'

  return { states, overallBias, bullishCount, bearishCount }
}

export function buildMarketIntelligence(candles, primaryEmaPeriod, enabledPeriods) {
  if (!candles.length) {
    return {
      primaryEma: [],
      crossovers: [],
      lastCrossover: null,
      trend: 'Sideways',
      confidence: { bullish: 50, bearish: 50, setup: 'Moderate Probability Setup' },
      consensus: { states: [], overallBias: 'Neutral', bullishCount: 0, bearishCount: 0 },
      risk: 'High Fakeout Risk',
      marketHealthScore: 0,
      marketHealthLabel: 'Weak Market',
    }
  }

  const closes = candles.map((c) => c.close)
  const primaryEma = calculateEMA(closes, primaryEmaPeriod)
  const crossoverMap = detectCrossovers(candles, primaryEma)
  const consensus = computeConsensus(candles, enabledPeriods)

  const crossovers = []
  crossoverMap.forEach((type, index) => {
    const strength = buildSignalStrength(candles, primaryEma, index)
    crossovers.push({
      index,
      type,
      time: candles[index].time,
      close: candles[index].close,
      ...strength,
    })
  })
  crossovers.sort((a, b) => a.index - b.index)
  const lastCrossover = crossovers[crossovers.length - 1] ?? null

  const recent = candles.slice(-30)
  const returns = []
  for (let i = 1; i < recent.length; i += 1) {
    returns.push((recent[i].close - recent[i - 1].close) / recent[i - 1].close)
  }
  const volatility = stdDev(returns) * 100
  const trend = getTrendLabel(candles)

  const bullishConfirmations = recent.filter(
    (_, idx) => idx > 0 && recent[idx].close > (primaryEma[candles.length - recent.length + idx] ?? Infinity),
  ).length
  const bearishConfirmations = recent.filter(
    (_, idx) => idx > 0 && recent[idx].close < (primaryEma[candles.length - recent.length + idx] ?? -Infinity),
  ).length

  const emaSlope = (() => {
    const a = primaryEma[primaryEma.length - 1]
    const b = primaryEma[primaryEma.length - 6]
    if (a == null || b == null) return 0
    return a - b
  })()

  const baseBullish =
    (trend === 'Uptrend' ? 24 : trend === 'Downtrend' ? 6 : 14) +
    clamp((bullishConfirmations / 30) * 30, 0, 30) +
    clamp(consensus.bullishCount * 9, 0, 24) +
    (emaSlope > 0 ? 12 : 4) +
    clamp(18 - volatility * 2.2, 0, 18)

  const bullish = clamp(Math.round(baseBullish), 1, 99)
  const bearish = 100 - bullish

  let setup = 'Moderate Probability Setup'
  if (bullish >= 70 || bearish >= 70) setup = 'High Probability Setup'
  if (volatility > 1.25 || Math.abs(bullishConfirmations - bearishConfirmations) < 4) {
    setup = 'High Fakeout Risk'
  }

  const risk = setup === 'High Probability Setup'
    ? 'High Probability Setup'
    : setup === 'Moderate Probability Setup'
      ? 'Moderate Probability Setup'
      : 'High Fakeout Risk'

  const latestStrength = lastCrossover?.score ?? 40
  const consensusScore = clamp(Math.abs(consensus.bullishCount - consensus.bearishCount) * 15, 0, 30)
  const trendScore = trend === 'Sideways' ? 10 : 20
  const volatilityScore = clamp(30 - volatility * 18, 0, 30)
  const marketHealthScore = clamp(
    Math.round(latestStrength * 0.35 + consensusScore + trendScore + volatilityScore),
    0,
    100,
  )

  let marketHealthLabel = 'Weak Market'
  if (marketHealthScore >= 80) marketHealthLabel = 'Strong Trend'
  else if (marketHealthScore >= 60) marketHealthLabel = 'Healthy Trend'
  else if (marketHealthScore >= 40) marketHealthLabel = 'Sideways'

  return {
    primaryEma,
    crossovers,
    lastCrossover,
    trend,
    confidence: { bullish, bearish, setup },
    consensus,
    risk,
    marketHealthScore,
    marketHealthLabel,
  }
}
