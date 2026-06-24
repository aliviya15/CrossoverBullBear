import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import SettingsPanel from './components/SettingsPanel'
import TradingChart from './components/TradingChart'
import SmartSignalPanel from './components/SmartSignalPanel'
import ConsensusPanel from './components/ConsensusPanel'
import AlertStack from './components/AlertStack'
import { useMarketData } from './hooks/useMarketData'
import { buildMarketIntelligence } from './utils/marketIntelligence'

export default function App() {
  const [symbol, setSymbol] = useState('BTCUSDT')
  const [interval, setInterval] = useState('15m')
  const [emaEnabled, setEmaEnabled] = useState(true)
  const [emaPeriod, setEmaPeriod] = useState(50)
  const [enabledConsensusPeriods, setEnabledConsensusPeriods] = useState([20, 50, 100, 200])
  const [beginnerMode, setBeginnerMode] = useState(false)
  const [alertsEnabled, setAlertsEnabled] = useState(false)
  const [alerts, setAlerts] = useState([])
  const lastAlertSignalRef = useRef(null)

  const { candles, livePrice, priceChange, status, error, retry } = useMarketData(
    symbol,
    interval,
  )

  const intelligence = useMemo(
    () => buildMarketIntelligence(candles, emaPeriod, enabledConsensusPeriods),
    [candles, emaPeriod, enabledConsensusPeriods],
  )

  useEffect(() => {
    const lastSignal = intelligence.lastCrossover
    if (!lastSignal || !alertsEnabled) return

    const signalKey = `${lastSignal.time}-${lastSignal.type}-${lastSignal.score}`
    if (signalKey === lastAlertSignalRef.current) return
    lastAlertSignalRef.current = signalKey

    const crossoverMessage = lastSignal.type === 'bullish'
      ? '🔵 New Bullish EMA Crossover Detected'
      : '🟠 New Bearish EMA Crossover Detected'
    const strengthMessage = `${lastSignal.stars} ${lastSignal.label} (${lastSignal.type})`

    const nextAlerts = [
      { id: `${signalKey}-a`, type: lastSignal.type, message: crossoverMessage },
      { id: `${signalKey}-b`, type: lastSignal.type, message: strengthMessage },
    ]

    setAlerts((prev) => [...nextAlerts, ...prev].slice(0, 4))

    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('ALIVIYA BullBear AI', { body: `${crossoverMessage} · ${strengthMessage}` })
      }
    }
  }, [intelligence.lastCrossover, alertsEnabled])

  useEffect(() => {
    if (!alerts.length) return undefined
    const timer = window.setTimeout(() => {
      setAlerts((prev) => prev.slice(0, -1))
    }, 4500)
    return () => window.clearTimeout(timer)
  }, [alerts])

  const handleToggleAlerts = async () => {
    if (!alertsEnabled && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
    setAlertsEnabled((v) => !v)
  }

  const handleToggleConsensusPeriod = (period) => {
    setEnabledConsensusPeriods((prev) => {
      if (prev.includes(period)) {
        if (prev.length === 1) return prev
        return prev.filter((p) => p !== period)
      }
      return [...prev, period].sort((a, b) => a - b)
    })
  }

  return (
    <div className="app">
      <Header
        symbol={symbol}
        interval={interval}
        livePrice={livePrice}
        priceChange={priceChange}
        status={status}
        onSymbolChange={setSymbol}
        onIntervalChange={setInterval}
      />
      <AlertStack alerts={alerts} />

      <main className="main">
        <section className="chart-section">
          {error ? (
            <div className="error-banner">
              <p>{error}</p>
              <button type="button" onClick={retry}>
                Retry
              </button>
            </div>
          ) : (
            <TradingChart
              candles={candles}
              emaEnabled={emaEnabled}
              emaPeriod={emaPeriod}
              intelligence={intelligence}
              beginnerMode={beginnerMode}
            />
          )}
        </section>

        <div className="sidebar">
          <SmartSignalPanel intelligence={intelligence} beginnerMode={beginnerMode} />
          <ConsensusPanel consensus={intelligence.consensus} beginnerMode={beginnerMode} />
          <SettingsPanel
            emaEnabled={emaEnabled}
            emaPeriod={emaPeriod}
            onToggleEma={() => setEmaEnabled((v) => !v)}
            onPeriodChange={setEmaPeriod}
            enabledConsensusPeriods={enabledConsensusPeriods}
            onToggleConsensusPeriod={handleToggleConsensusPeriod}
            beginnerMode={beginnerMode}
            onToggleBeginnerMode={() => setBeginnerMode((v) => !v)}
            alertsEnabled={alertsEnabled}
            onToggleAlerts={handleToggleAlerts}
          />
        </div>
      </main>

      <footer className="footer">
        <p>
          ALIVIYA BullBear AI · Spot trend changes instantly. Trade smarter with visual intelligence.
          {' '}· Live data via Binance · For learning only — not financial advice.
        </p>
      </footer>
    </div>
  )
}
