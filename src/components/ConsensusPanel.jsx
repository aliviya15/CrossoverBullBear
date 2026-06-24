function simplifySignal(signal) {
  if (signal === 'Bullish') return '🟢 Possible Up Move'
  if (signal === 'Bearish') return '🔴 Possible Down Move'
  return '🟡 Wait and watch'
}

export default function ConsensusPanel({ consensus, beginnerMode }) {
  return (
    <section className="consensus-panel glass-card">
      <div className="panel-head">
        <h3>Multi-EMA Consensus Engine</h3>
      </div>

      <div className="consensus-list">
        {consensus.states.map((item) => (
          <div key={item.period} className="consensus-row">
            <span>{item.period} EMA</span>
            <strong className={`signal-${item.signal.toLowerCase()}`}>
              {beginnerMode ? simplifySignal(item.signal) : item.signal}
            </strong>
          </div>
        ))}
      </div>

      <div className="overall-bias">
        <p>Overall Market Bias</p>
        <strong className={`signal-${consensus.overallBias.toLowerCase()}`}>
          {consensus.overallBias === 'Bullish' && '🟢 '}
          {consensus.overallBias === 'Bearish' && '🔴 '}
          {consensus.overallBias === 'Neutral' && '🟡 '}
          {consensus.overallBias}
        </strong>
      </div>
    </section>
  )
}
