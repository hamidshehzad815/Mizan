import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export function useTimer({ initialSeconds = 0 } = {}) {
  const [mode, setMode] = useState('stopwatch') // 'stopwatch' | 'countdown'
  const [status, setStatus] = useState('idle') // 'idle' | 'running' | 'paused'
  const [seconds, setSeconds] = useState(() => Math.max(0, initialSeconds))

  const intervalRef = useRef(null)

  const isRunning = status === 'running'

  const start = useCallback(() => {
    setStatus((s) => (s === 'running' ? s : 'running'))
  }, [])

  const pause = useCallback(() => {
    setStatus((s) => (s === 'running' ? 'paused' : s))
  }, [])

  const reset = useCallback((nextSeconds = 0) => {
    setSeconds(Math.max(0, nextSeconds))
    setStatus('idle')
  }, [])

  const toggleMode = useCallback(() => {
    setMode((m) => (m === 'stopwatch' ? 'countdown' : 'stopwatch'))
  }, [])

  useEffect(() => {
    if (!isRunning) return
    if (intervalRef.current) return

    intervalRef.current = setInterval(() => {
      setSeconds((s) => s + 1)
    }, 1000)

    return () => {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [isRunning])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const api = useMemo(
    () => ({
      mode,
      status,
      seconds,
      isRunning,
      setMode,
      start,
      pause,
      reset,
      toggleMode,
    }),
    [mode, status, seconds, isRunning, start, pause, reset, toggleMode],
  )

  return api
}

