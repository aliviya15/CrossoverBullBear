import { useEffect, useMemo, useRef } from 'react'
import { createChart } from 'lightweight-charts'
import { CHART_COLORS } from '../constants'
import { calculateEMA } from '../utils/ema'
import { detectCrossovers, formatCrossoverCandle } from '../utils/crossover'

export default function TradingChart({ candles, emaEnabled, emaPeriod, intelligence, beginnerMode }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const candleSeriesRef = useRef(null)
  const emaSeriesRef = useRef(null)

  const chartData = useMemo(() => {
    if (candles.length === 0) {
      return { candleData: [], emaData: [], crossCount: { bullish: 0, bearish: 0 }, markers: [] }
    }

    const closes = candles.map((c) => c.close)
    const emaValues = calculateEMA(closes, emaPeriod)
    const crossovers = emaEnabled ? detectCrossovers(candles, emaValues) : new Map()

    const candleData = candles.map((candle, index) => {
      const signal = candle.isClosed ? crossovers.get(index) : undefined
      return formatCrossoverCandle(
        {
          time: candle.time,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        },
        signal,
        CHART_COLORS,
      )
    })

    const emaData = emaEnabled
      ? candles
          .map((candle, index) =>
            emaValues[index] != null
              ? { time: candle.time, value: emaValues[index] }
              : null,
          )
          .filter(Boolean)
      : []

    let bullish = 0
    let bearish = 0
    crossovers.forEach((type) => {
      if (type === 'bullish') bullish += 1
      if (type === 'bearish') bearish += 1
    })

    const markers = (intelligence?.crossovers ?? []).map((signal) => ({
      time: signal.time,
      position: signal.type === 'bullish' ? 'belowBar' : 'aboveBar',
      color: signal.type === 'bullish' ? CHART_COLORS.bullishCross : CHART_COLORS.bearishCross,
      shape: 'circle',
      text: beginnerMode
        ? signal.type === 'bullish'
          ? `🟢 ${signal.stars}`
          : `🔴 ${signal.stars}`
        : `${signal.stars} ${signal.label.split(' ')[0]}`,
    }))

    return { candleData, emaData, crossCount: { bullish, bearish }, markers }
  }, [candles, emaEnabled, emaPeriod, intelligence?.crossovers, beginnerMode])

  useEffect(() => {
    if (!containerRef.current) return undefined

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: CHART_COLORS.background },
        textColor: CHART_COLORS.text,
        fontFamily: 'DM Sans, system-ui, sans-serif',
      },
      grid: {
        vertLines: { color: CHART_COLORS.grid },
        horzLines: { color: CHART_COLORS.grid },
      },
      crosshair: {
        mode: 1,
        vertLine: { color: '#334155', labelBackgroundColor: '#1e293b' },
        horzLine: { color: '#334155', labelBackgroundColor: '#1e293b' },
      },
      rightPriceScale: {
        borderColor: '#1e293b',
      },
      timeScale: {
        borderColor: '#1e293b',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: { vertTouchDrag: false },
    })

    const candleSeries = chart.addCandlestickSeries({
      upColor: CHART_COLORS.bullish,
      downColor: CHART_COLORS.bearish,
      borderUpColor: CHART_COLORS.bullish,
      borderDownColor: CHART_COLORS.bearish,
      wickUpColor: CHART_COLORS.bullish,
      wickDownColor: CHART_COLORS.bearish,
    })

    const emaSeries = chart.addLineSeries({
      color: CHART_COLORS.ema,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: emaEnabled,
      crosshairMarkerVisible: false,
    })

    chartRef.current = chart
    candleSeriesRef.current = candleSeries
    emaSeriesRef.current = emaSeries

    const resizeObserver = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      chart.applyOptions({ width, height })
    })

    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
      emaSeriesRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!candleSeriesRef.current || !emaSeriesRef.current) return

    candleSeriesRef.current.setData(chartData.candleData)
    emaSeriesRef.current.setData(chartData.emaData)
    emaSeriesRef.current.applyOptions({ lastValueVisible: emaEnabled })
    candleSeriesRef.current.setMarkers(chartData.markers)

    if (chartRef.current && chartData.candleData.length > 0) {
      chartRef.current.timeScale().scrollToRealTime()
    }
  }, [chartData, emaEnabled])

  return (
    <div className="chart-wrap">
      <div ref={containerRef} className="chart-canvas" />
      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-dot bullish" />
          Bullish
        </span>
        <span className="legend-item">
          <span className="legend-dot bearish" />
          Bearish
        </span>
        {emaEnabled && (
          <>
            <span className="legend-item">
              <span className="legend-dot ema" />
              EMA {emaPeriod}
            </span>
            <span className="legend-item">
              <span className="legend-dot bullish-cross" />
              {beginnerMode ? 'Buy chance' : 'Bull cross'} ({chartData.crossCount.bullish})
            </span>
            <span className="legend-item">
              <span className="legend-dot bearish-cross" />
              {beginnerMode ? 'Sell chance' : 'Bear cross'} ({chartData.crossCount.bearish})
            </span>
          </>
        )}
      </div>
      {intelligence?.lastCrossover && (
        <div className="signal-badge">
          <p>{beginnerMode ? 'Latest opportunity' : 'Latest crossover'}</p>
          <strong>
            {beginnerMode
              ? intelligence.lastCrossover.type === 'bullish'
                ? '🟢 Possible Buy Opportunity'
                : '🔴 Possible Sell Opportunity'
              : intelligence.lastCrossover.type === 'bullish'
                ? 'Bullish EMA Crossover'
                : 'Bearish EMA Crossover'}
          </strong>
          <span>{intelligence.lastCrossover.stars} {intelligence.lastCrossover.label}</span>
        </div>
      )}
    </div>
  )
}
