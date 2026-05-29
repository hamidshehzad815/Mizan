import { toHijri } from 'hijri-date/lib/safe'
import { usePointsToday } from '../../hooks/usePointsToday.js'

function formatDate(d) {
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatHijri(d) {
  try {
    const h = toHijri(d)
    return `${h.getDate()} ${h.getMonthName()} ${h.getFullYear()} AH`
  } catch {
    return ''
  }
}

export function Header() {
  const now = new Date()
  const { loading: pointsLoading, points } = usePointsToday()

  return (
    <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="font-heading text-3xl font-semibold tracking-wide text-ink-100">
          {formatDate(now)}
        </div>
        <div className="mt-1 text-sm text-ink-200/70">{formatHijri(now)}</div>
      </div>

      <div className="flex gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <div className="text-[11px] uppercase tracking-wide text-ink-200/60">
            streak
          </div>
          <div className="text-sm font-semibold text-ink-100">—</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <div className="text-[11px] uppercase tracking-wide text-ink-200/60">
            points today
          </div>
          <div className="text-sm font-semibold text-ink-100">
            {pointsLoading ? '…' : points}
          </div>
        </div>
      </div>
    </header>
  )
}

