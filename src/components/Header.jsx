import { INTERVALS, SYMBOLS } from '../constants'

export default function Header({
  symbol,
  interval,
  livePrice,
  priceChange,
  status,
  onSymbolChange,
  onIntervalChange,
}) {
  const symbolLabel = SYMBOLS.find((s) => s.id === symbol)?.label ?? symbol
  const isUp = priceChange != null && priceChange >= 0

  const statusLabel = {
    loading: 'Loading…',
    connecting: 'Connecting…',
    live: 'Live',
    reconnecting: 'Reconnecting…',
    error: 'Offline',
  }[status] ?? status

  return (
    <header className="header">
      <div className="header-brand">
        <p className="header-kicker">Aliviya</p>
        <h1 className="header-title">ALIVIYA BullBear AI</h1>
        <p className="header-subtitle">Spot trend changes instantly. Trade smarter with visual intelligence.</p>
      </div>

      <div className="header-price">
        <p className="price-symbol">{symbolLabel}</p>
        <p className="price-value">
        {/* <p classname="price-symbol"></p> */}

          {livePrice != null
            ? livePrice.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
                // maximumFractionDigits
              
                
              })
            : '—'}
        </p>
        {priceChange != null && (
          <p className={`price-change ${isUp ? 'up' : 'down'}`}>
            {isUp ? '+' : ''}
            {priceChange.toFixed(2)}%
          </p>
        )}
        <span className={`status-pill ${status}`}>{statusLabel}</span>
      </div>

      <div className="header-controls">
        <div className="control-group">
          <label htmlFor="symbol-select">Pair</label>
          <select
            id="symbol-select"
            value={symbol}
            onChange={(e) => onSymbolChange(e.target.value)}
          >
            {SYMBOLS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <span className="control-label">Timeframe</span>
          <div className="interval-tabs">
            {INTERVALS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={interval === id ? 'active' : ''}
                onClick={() => onIntervalChange(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
