import { useState } from 'react'
import { DontCard } from '../components/habits/DontCard.jsx'
import { HabitCard } from '../components/habits/HabitCard.jsx'
import { useHabits } from '../hooks/useHabits.js'
import { usePointsToday } from '../hooks/usePointsToday.js'
import { quoteForDate } from '../lib/quotes.js'

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'flex-1 rounded-xl px-3 py-2 text-sm font-medium transition',
        active
          ? 'bg-gold-500/15 text-ink-100 ring-1 ring-gold-500/30'
          : 'text-ink-200/70 hover:bg-white/5 hover:text-ink-100',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

export function DashboardPage() {
  const { today, loading, error, doHabits, dontHabits, getLog, setCompleted } =
    useHabits()
  const { points } = usePointsToday()
  const [tab, setTab] = useState('do')

  if (loading) {
    return <div className="text-sm text-ink-200/70">Loading today…</div>
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        {error}
      </div>
    )
  }

  if (doHabits.length === 0 && dontHabits.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="font-heading text-xl font-semibold text-ink-100">
          No active habits
        </div>
        <div className="mt-2 text-sm text-ink-200/70">
          Add habits from the Habits page to start tracking.
        </div>
      </div>
    )
  }

  const doneCount = doHabits.filter((h) => getLog(h.id)?.completed).length
  const violatedCount = dontHabits.filter((h) => getLog(h.id)?.completed).length
  const quote = quoteForDate(today)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gold-500/20 bg-gold-500/5 p-4 md:p-5">
        <div className="text-xs uppercase tracking-wide text-gold-400/80">
          Daily quote
        </div>
        <div className="mt-2 font-heading text-xl text-ink-100 md:text-2xl">
          {quote.ar}
        </div>
        <div className="mt-1 text-sm text-ink-200/70">{quote.en}</div>
      </section>

      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="font-heading text-xl font-semibold text-ink-100">
            Today’s Dashboard
          </div>
          <div className="mt-1 text-sm text-ink-200/70">
            DO completed: {doneCount}/{doHabits.length} · DON’Ts violated:{' '}
            {violatedCount} · Points:{' '}
            <span className="font-semibold text-ink-100">{points}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">
        <TabButton active={tab === 'do'} onClick={() => setTab('do')}>
          DO ({doneCount}/{doHabits.length})
        </TabButton>
        <TabButton active={tab === 'dont'} onClick={() => setTab('dont')}>
          DON’T ({violatedCount === 0 ? 'clean' : `${violatedCount} violated`})
        </TabButton>
      </div>

      {tab === 'do' ? (
        <section>
          <div className="flex items-end justify-between gap-3">
            <div className="text-xs uppercase tracking-wide text-ink-200/60">
              DO habits
            </div>
            <div className="text-xs text-ink-200/60">
              {doHabits.length
                ? Math.round((doneCount / doHabits.length) * 100)
                : 0}
              %
            </div>
          </div>
          <div className="mt-3 space-y-3">
            {doHabits.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-ink-200/70">
                No DO habits yet.
              </div>
            ) : (
              doHabits.map((h) => {
                const log = getLog(h.id)
                const done = Boolean(log?.completed)
                const secondsDone = Number(log?.seconds_done ?? 0)
                return (
                  <HabitCard
                    key={h.id}
                    habit={h}
                    done={done}
                    secondsDone={secondsDone}
                    onToggle={() =>
                      setCompleted({ habit: h, completed: !done })
                    }
                    onSaveProgress={(secs) =>
                      setCompleted({
                        habit: h,
                        completed: false,
                        secondsDone: secs,
                      })
                    }
                    onAutoComplete={(secs) =>
                      setCompleted({
                        habit: h,
                        completed: true,
                        secondsDone: secs,
                      })
                    }
                    onManualDone={(secs) =>
                      setCompleted({
                        habit: h,
                        completed: true,
                        secondsDone: secs,
                      })
                    }
                  />
                )
              })
            )}
          </div>
        </section>
      ) : (
        <section>
          <div className="flex items-end justify-between gap-3">
            <div className="text-xs uppercase tracking-wide text-ink-200/60">
              DON’T habits
            </div>
            <div className="text-xs text-ink-200/60">
              {violatedCount === 0 ? 'Clean' : `${violatedCount} violated`}
            </div>
          </div>
          <div className="mt-3 space-y-3">
            {dontHabits.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-ink-200/70">
                No DON’T habits yet.
              </div>
            ) : (
              dontHabits.map((h) => {
                const violated = Boolean(getLog(h.id)?.completed)
                return (
                  <DontCard
                    key={h.id}
                    habit={h}
                    violated={violated}
                    onToggle={() =>
                      setCompleted({ habit: h, completed: !violated })
                    }
                  />
                )
              })
            )}
          </div>
        </section>
      )}
    </div>
  )
}

export default DashboardPage
