function formatSeconds(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds ?? 0))
  const m = Math.floor(s / 60)
  const r = s % 60
  return m > 0 ? `${m}m ${String(r).padStart(2, '0')}s` : `${r}s`
}

function categoryLabel(category) {
  if (category === 'deen') return 'Deen'
  if (category === 'health') return 'Health'
  if (category === 'mindset') return 'Mindset'
  return category
}

import { TimerPanel } from './TimerPanel.jsx'

export function HabitCard({
  habit,
  done,
  secondsDone,
  onToggle,
  onSaveProgress,
  onAutoComplete,
  onManualDone,
}) {
  return (
    <div
      className={[
        'w-full rounded-2xl border px-4 py-3 text-left transition',
        done
          ? 'border-gold-500/40 bg-gold-500/10'
          : 'border-white/10 bg-white/5 hover:bg-white/10',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ink-100">
            {habit.name}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] font-semibold text-ink-200/80">
              {categoryLabel(habit.category)}
            </span>
            {habit.is_timed ? (
              <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] font-semibold text-ink-200/70">
                Goal: {formatSeconds(habit.goal_seconds)}
              </span>
            ) : null}
          </div>
        </div>

        {!habit.is_timed ? (
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={done}
            aria-label={done ? `Unmark ${habit.name}` : `Mark ${habit.name} as done`}
            className={[
              'shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40',
              done
                ? 'bg-gold-500 text-black'
                : 'bg-white/10 text-ink-200/80 hover:bg-white/15',
            ].join(' ')}
          >
            {done ? 'Done' : 'Mark'}
          </button>
        ) : (
          <div
            className={[
              'shrink-0 rounded-full px-3 py-1 text-xs font-semibold',
              done ? 'bg-gold-500 text-black' : 'bg-white/10 text-ink-200/80',
            ].join(' ')}
          >
            {done ? 'Done' : 'Timed'}
          </div>
        )}
      </div>

      {habit.is_timed ? (
        <TimerPanel
          goalSeconds={habit.goal_seconds}
          done={done}
          initialSecondsDone={secondsDone ?? 0}
          onProgress={onSaveProgress}
          onComplete={onAutoComplete}
          onManualDone={onManualDone}
        />
      ) : null}
    </div>
  )
}

