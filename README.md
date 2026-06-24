# Crossover BullBear — Aliviya

A clean, beginner-friendly trading chart that highlights EMA crossover candles in real time.

## Features

- **Live market data** from Binance (REST + WebSocket)
- **Candlestick chart** with real-time price updates
- **EMA crossover system** — signals confirmed only after candle close
- **Minimal highlight logic** — only the exact crossover candle changes color
- **Settings** — EMA on by default, period options: 20, 50, 100, 200 (default 50)
- **Responsive** — works on mobile and desktop

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Disclaimer

For educational purposes only. Not financial advice.
