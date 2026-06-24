export default function AlertStack({ alerts }) {
  if (!alerts.length) return null

  return (
    <div className="alert-stack" aria-live="polite">
      {alerts.map((alert) => (
        <div key={alert.id} className={`alert-item ${alert.type}`}>
          <p>{alert.message}</p>
        </div>
      ))}
    </div>
  )
}
