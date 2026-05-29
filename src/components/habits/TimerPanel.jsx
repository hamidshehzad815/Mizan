import { useEffect, useMemo, useRef, useState } from 'react'
import { useTimer } from '../../hooks/useTimer.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds ?? 0))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export function TimerPanel({
  goalSeconds,
  done,
  initialSecondsDone = 0,
  onProgress,
  onComplete,
  onManualDone,
}) {
  const safeGoal = Math.max(1, Number(goalSeconds || 0))
  const timer = useTimer({ initialSeconds: Number(initialSecondsDone || 0) })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // If server log changes (e.g. refresh), sync local view if not actively running.
  useEffect(() => {
    if (timer.isRunning) return
    timer.reset(Number(initialSecondsDone || 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSecondsDone, done])

  const progress = clamp(timer.seconds / safeGoal, 0, 1)
  const remaining = Math.max(0, safeGoal - timer.seconds)

  const displaySeconds =
    timer.mode === 'countdown' ? remaining : Math.min(timer.seconds, safeGoal)

  const completedByTimer = timer.seconds >= safeGoal

  const didFireCompleteRef = useRef(false)
  useEffect(() => {
    if (done) return
    if (!completedByTimer) return
    if (didFireCompleteRef.current) return
    didFireCompleteRef.current = true
    timer.pause()
    onComplete?.(safeGoal)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedByTimer, done, safeGoal])

  useEffect(() => {
    if (!done) didFireCompleteRef.current = false
  }, [done])

  const canSavePartial = !done && timer.seconds > 0 && timer.seconds < safeGoal

  const modeLabel = useMemo(
    () => (timer.mode === 'stopwatch' ? 'Stopwatch' : 'Countdown'),
    [timer.mode],
  )

  async function savePartial() {
    if (!canSavePartial) return
    setSaveError('')
    setSaving(true)
    try {
      await onProgress?.(timer.seconds)
    } catch (e) {
      setSaveError(e?.message || 'Failed to save progress.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-3 rounded-2xl border border-white/10 bg-black/20 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wide text-ink-200/60">
            Timer
          </div>
          <div className="mt-1 font-heading text-2xl text-ink-100">
            {formatClock(displaySeconds)}
          </div>
          <div className="mt-1 text-xs text-ink-200/60">
            Goal: {formatClock(safeGoal)} · Mode: {modeLabel}
          </div>
        </div>

        <button
          type="button"
          onClick={timer.toggleMode}
          aria-label="Toggle timer mode"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-ink-100 transition hover:bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40"
        >
          Toggle mode
        </button>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gold-500"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {!timer.isRunning ? (
          <button
            type="button"
            onClick={timer.start}
            disabled={done}
            className="rounded-xl bg-gold-500 px-3 py-2 text-xs font-semibold text-black transition hover:bg-gold-400 disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40"
          >
            {timer.status === 'paused' ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              timer.pause()
              // lightweight auto-save on pause (best effort)
              onProgress?.(timer.seconds)
            }}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-ink-100 transition hover:bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40"
          >
            Pause
          </button>
        )}

        <button
          type="button"
          onClick={() => timer.reset(0)}
          disabled={timer.isRunning}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-ink-100 transition hover:bg-white/10 disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40"
        >
          Reset
        </button>

        <button
          type="button"
          onClick={async () => {
            timer.pause()
            await onManualDone?.(timer.seconds)
          }}
          disabled={done}
          className="rounded-xl border border-gold-500/30 bg-gold-500/10 px-3 py-2 text-xs font-semibold text-ink-100 transition hover:bg-gold-500/15 disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40"
        >
          Mark done
        </button>

        <button
          type="button"
          onClick={savePartial}
          disabled={!canSavePartial || saving}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-ink-100 transition hover:bg-white/10 disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40"
        >
          {saving ? 'Saving…' : 'Save progress'}
        </button>
      </div>

      {saveError ? (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
          {saveError}
        </div>
      ) : null}
    </div>
  )
}

