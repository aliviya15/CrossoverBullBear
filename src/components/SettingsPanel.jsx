import { EMA_PERIODS } from '../constants'

export default function SettingsPanel({
  emaEnabled,
  emaPeriod,
  onToggleEma,
  onPeriodChange,
  enabledConsensusPeriods,
  onToggleConsensusPeriod,
  beginnerMode,
  onToggleBeginnerMode,
  alertsEnabled,
  onToggleAlerts,
}) {
  return (
    <aside className="settings">
      <h2 className="settings-title">Settings</h2>

      <div className="setting-row">
        <div>
          <p className="setting-label">EMA Crossover</p>
          <p className="setting-hint">Highlights the exact candle where price crosses the EMA.</p>
        </div>
        <button
          type="button"
          className={`toggle ${emaEnabled ? 'on' : ''}`}
          onClick={onToggleEma}
          aria-pressed={emaEnabled}
          aria-label="Toggle EMA crossover"
        >
          <span className="toggle-thumb" />
        </button>
      </div>

      <div className="setting-row column">
        <p className="setting-label">EMA Period</p>
        <div className="period-grid">
          {EMA_PERIODS.map((period) => (
            <button
              key={period}
              type="button"
              className={`period-btn ${emaPeriod === period ? 'active' : ''} ${!emaEnabled ? 'disabled' : ''}`}
              onClick={() => onPeriodChange(period)}
              disabled={!emaEnabled}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row column">
        <p className="setting-label">Multi-EMA Consensus</p>
        <p className="setting-hint">Enable the EMA lines used by the consensus engine.</p>
        <div className="period-grid">
          {EMA_PERIODS.map((period) => (
            <button
              key={`consensus-${period}`}
              type="button"
              className={`period-btn ${enabledConsensusPeriods.includes(period) ? 'active' : ''}`}
              onClick={() => onToggleConsensusPeriod(period)}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <div>
          <p className="setting-label">Beginner Mode</p>
          <p className="setting-hint">Use simple guidance like possible buy/sell opportunity.</p>
        </div>
        <button
          type="button"
          className={`toggle ${beginnerMode ? 'on' : ''}`}
          onClick={onToggleBeginnerMode}
          aria-pressed={beginnerMode}
          aria-label="Toggle beginner mode"
        >
          <span className="toggle-thumb" />
        </button>
      </div>

      <div className="setting-row">
        <div>
          <p className="setting-label">Alert Notifications</p>
          <p className="setting-hint">Receive in-app alerts and browser notifications on new signals.</p>
        </div>
        <button
          type="button"
          className={`toggle ${alertsEnabled ? 'on' : ''}`}
          onClick={onToggleAlerts}
          aria-pressed={alertsEnabled}
          aria-label="Toggle signal alerts"
        >
          <span className="toggle-thumb" />
        </button>
      </div>

      <div className="guide">
        <p className="guide-title">Color key</p>
        <ul className="color-key">
          <li><span className="key-dot bullish" /> Green — normal bullish candle</li>
          <li><span className="key-dot bearish" /> Red — normal bearish candle</li>
          <li><span className="key-dot bullish-cross" /> Blue — bullish EMA crossover</li>
          <li><span className="key-dot bearish-cross" /> Orange — bearish EMA crossover</li>
          <li><span className="key-dot ema" /> Purple — EMA line</li>
        </ul>
        <p className="guide-title spaced">How it works</p>
        <ul>
          <li>
            <strong>Bull cross</strong> — previous close below EMA, current close above EMA.
          </li>
          <li>
            <strong>Bear cross</strong> — previous close above EMA, current close below EMA.
          </li>
          <li>Signals appear only after a candle fully closes.</li>
          <li>Only the crossover candle is highlighted — everything else stays normal.</li>
          <li>Strength ratings use volume, body size, EMA distance, and momentum.</li>
          <li>Confidence system reviews trend, confirmations, volatility, and EMA slope.</li>
        </ul>
      </div>
    </aside>
  )
}
