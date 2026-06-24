import { useCallback, useEffect, useRef, useState } from 'react'
import { BINANCE_REST, BINANCE_WS } from '../constants'

function parseKline(kline, isClosed = true) {
  return {
    time: Math.floor(kline[0] / 1000),
    open: parseFloat(kline[1]),
    high: parseFloat(kline[2]),
    low: parseFloat(kline[3]),
    close: parseFloat(kline[4]),
    volume: parseFloat(kline[5]),
    isClosed,
  }
}

export function useMarketData(symbol, interval) {
  const [candles, setCandles] = useState([])
  const [livePrice, setLivePrice] = useState(null)
  const [priceChange, setPriceChange] = useState(null)
  const [status, setStatus] = useState('connecting')
  const [error, setError] = useState(null)
  const wsRef = useRef(null)

  const fetchHistory = useCallback(async () => {
    setStatus('loading')
    setError(null)

    try {
      const url = `${BINANCE_REST}/klines?symbol=${symbol}&interval=${interval}&limit=500`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Unable to load market data')
      }

      const data = await response.json()
      const parsed = data.map((kline, index, arr) =>
        parseKline(kline, index < arr.length - 1),
      )

      setCandles(parsed)

      const last = parsed[parsed.length - 1]
      if (last) {
        setLivePrice(last.close)
        const first = parsed[0]
        if (first) {
          setPriceChange(((last.close - first.open) / first.open) * 100)
        }
      }

      setStatus('live')
    } catch (err) {
      setError(err.message)
      setStatus('error')
    }
  }, [symbol, interval])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }

    const stream = `${symbol.toLowerCase()}@kline_${interval}`
    const ws = new WebSocket(`${BINANCE_WS}/${stream}`)
    wsRef.current = ws

    ws.onopen = () => {
      if (status !== 'error') setStatus('live')
    }

    ws.onmessage = (event) => {
      const payload = JSON.parse(event.data)
      const k = payload.k
      const candle = parseKline(
        [k.t, k.o, k.h, k.l, k.c, k.v],
        k.x,
      )

      setLivePrice(candle.close)

      setCandles((prev) => {
        if (prev.length === 0) return [candle]

        const next = [...prev]
        const lastIndex = next.length - 1

        if (next[lastIndex].time === candle.time) {
          next[lastIndex] = candle
        } else if (candle.time > next[lastIndex].time) {
          if (lastIndex >= 0) {
            next[lastIndex] = { ...next[lastIndex], isClosed: true }
          }
          next.push(candle)
        }

        if (next.length > 500) {
          next.shift()
        }

        const first = next[0]
        if (first) {
          setPriceChange(((candle.close - first.open) / first.open) * 100)
        }

        return next
      })
    }

    ws.onerror = () => {
      setStatus('reconnecting')
    }

    ws.onclose = () => {
      setStatus('reconnecting')
    }

    return () => {
      ws.close()
      wsRef.current = null
    }
  }, [symbol, interval])

  return {
    candles,
    livePrice,
    priceChange,
    status,
    error,
    retry: fetchHistory,
  }
}
