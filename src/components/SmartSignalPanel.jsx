function getSimpleSignalText(type) {
  if (type === 'bullish') return 'Possible Buy Opportunity'
  if (type === 'bearish') return 'Possible Sell Opportunity'
  return 'No clear opportunity yet'
}

function getBiasTone(bias) {
  if (bias === 'Bullish') return 'bull'
  if (bias === 'Bearish') return 'bear'
  return 'neutral'
}

function getRiskIcon(risk) {
  if (risk === 'High Probability Setup') return '🟢'
  if (risk === 'Moderate Probability Setup') return '🟡'
  return '🔴'
}

export default function SmartSignalPanel({ intelligence, beginnerMode }) {
  const { lastCrossover, trend, confidence, consensus, risk, marketHealthScore, marketHealthLabel } = intelligence
  const biasTone = getBiasTone(consensus.overallBias)

  return (
    <section className="smart-panel glass-card">
      <div className="smart-panel-head">
        <p className="kicker">Smart Signal Panel</p>
        <h3>AI Trader Assistant</h3>
      </div>

      <div className="smart-grid">
        <article className="smart-item">
          <p>Current Trend</p>
          <strong>{trend}</strong>
        </article>
        <article className="smart-item">
          <p>Last Crossover</p>
          <strong>
            {lastCrossover
              ? beginnerMode
                ? `${lastCrossover.type === 'bullish' ? '🟢' : '🔴'} ${getSimpleSignalText(lastCrossover.type)}`
                : lastCrossover.type === 'bullish'
                  ? 'Bullish Crossover'
                  : 'Bearish Crossover'
              : 'No signal yet'}
          </strong>
        </article>
        <article className="smart-item">
          <p>Signal Strength</p>
          <strong>
            {lastCrossover ? `${lastCrossover.stars} ${lastCrossover.label}` : '—'}
          </strong>
        </article>
        <article className="smart-item">
          <p>Confidence %</p>
          <strong>
            Bullish {confidence.bullish}% / Bearish {confidence.bearish}%
          </strong>
        </article>
        <article className={`smart-item tone-${biasTone}`}>
          <p>Market Bias</p>
          <strong>{consensus.overallBias}</strong>
        </article>
        <article className="smart-item">
          <p>Risk Level</p>
          <strong>
            {getRiskIcon(risk)} {risk}
          </strong>
        </article>
        <article className="smart-item health">
          <p>Market Health Score</p>
          <strong>
            {marketHealthScore}/100 · {marketHealthLabel}
          </strong>
        </article>
      </div>
    </section>
  )
}
