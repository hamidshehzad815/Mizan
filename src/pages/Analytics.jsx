import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAnalytics } from '../hooks/useAnalytics.js'

function shortDate(iso) {
  return iso.slice(5)
}

function ViewToggle({ active, onChange }) {
  return (
    <div className="flex gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">
      {['daily', 'weekly'].map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={[
            'flex-1 rounded-xl px-3 py-2 text-sm font-medium capitalize transition',
            active === v
              ? 'bg-gold-500/15 text-ink-100 ring-1 ring-gold-500/30'
              : 'text-ink-200/70 hover:bg-white/5 hover:text-ink-100',
          ].join(' ')}
        >
          {v}
        </button>
      ))}
    </div>
  )
}

const tooltipStyle = {
  background: 'rgba(11,15,25,0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: '#E9E7E2',
}

function avgCompletionPct(lines, daySummariesByDate) {
  const active = lines.filter((row) => {
    const s = daySummariesByDate.get(row.date)
    return s && s.doTotal > 0
  })
  if (!active.length) return 0
  return Math.round(
    active.reduce((sum, row) => sum + row.completionPct, 0) / active.length,
  )
}

function avgWeeklyCompletionPct(weeks) {
  const active = weeks.filter((w) => w.activeDays > 0)
  if (!active.length) return 0
  return Math.round(
    active.reduce((sum, w) => sum + w.completionPct, 0) / active.length,
  )
}

export function AnalyticsPage() {
  const [view, setView] = useState('daily')
  const a = useAnalytics({ days: 90 })

  const daily = useMemo(() => {
    const dates = a.dates.slice(-7)
    const dateSet = new Set(dates)
    return {
      dates,
      completionLine: a.completionLine.filter((r) => dateSet.has(r.date)),
      violationsLine: a.violationsLine.filter((r) => dateSet.has(r.date)),
      pointsArea: a.pointsArea.filter((r) => dateSet.has(r.date)),
      pointsTotal: a.pointsArea
        .filter((r) => dateSet.has(r.date))
        .reduce((sum, r) => sum + (r.points ?? 0), 0),
    }
  }, [a.completionLine, a.dates, a.pointsArea, a.violationsLine])

  const weekly = useMemo(() => a.weeklySeries.slice(-12), [a.weeklySeries])

  if (a.loading) return <div className="text-sm text-ink-200/70">Loading…</div>
  if (a.error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        {a.error}
      </div>
    )
  }

  const periodLabel =
    view === 'daily'
      ? daily.dates.length
        ? `${daily.dates[0]} → ${daily.dates[daily.dates.length - 1]}`
        : 'No data yet'
      : weekly.length
        ? `${weekly[0]?.weekStart ?? '—'} → ${weekly[weekly.length - 1]?.weekEnd ?? '—'}`
        : 'No data yet'

  const dailyDayCount = daily.dates.length
  const weeklyWeekCount = weekly.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-heading text-xl font-semibold text-ink-100">
            Analytics
          </div>
          <div className="mt-1 text-sm text-ink-200/70">
            {periodLabel}
            {a.registeredDate ? (
              <span className="text-ink-200/50"> · since {a.registeredDate}</span>
            ) : null}
          </div>
        </div>
        <ViewToggle active={view} onChange={setView} />
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs uppercase tracking-wide text-ink-200/60">
            current streak
          </div>
          <div className="mt-1 font-heading text-3xl text-ink-100">
            {a.currentStreak}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs uppercase tracking-wide text-ink-200/60">
            best streak
          </div>
          <div className="mt-1 font-heading text-3xl text-ink-100">
            {a.bestStreak}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs uppercase tracking-wide text-ink-200/60">
            {view === 'daily'
              ? `avg completion (${dailyDayCount}d)`
              : `avg completion (${weeklyWeekCount}w)`}
          </div>
          <div className="mt-1 font-heading text-3xl text-ink-100">
            {view === 'daily'
              ? avgCompletionPct(daily.completionLine, a.daySummariesByDate)
              : avgWeeklyCompletionPct(weekly)}
            %
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs uppercase tracking-wide text-ink-200/60">
            {view === 'daily'
              ? `points (${dailyDayCount}d)`
              : `points (${weeklyWeekCount}w)`}
          </div>
          <div className="mt-1 font-heading text-3xl text-ink-100">
            {view === 'daily'
              ? daily.pointsTotal
              : weekly.reduce((s, r) => s + r.points, 0)}
          </div>
          <div className="mt-1 text-xs text-ink-200/50">
            all-time: {a.totalPoints ?? 0}
          </div>
        </div>
      </section>

      {view === 'daily' ? (
        <>
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-wide text-ink-200/60">
                DO completion ({dailyDayCount} days)
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={daily.completionLine}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={shortDate}
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line
                      type="monotone"
                      dataKey="completionPct"
                      stroke="#C9A84C"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#C9A84C' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-wide text-ink-200/60">
                DON’T violations ({dailyDayCount} days)
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={daily.violationsLine}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={shortDate}
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="violations" fill="rgba(239,68,68,0.75)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-wide text-ink-200/60">
              daily points ({dailyDayCount} days)
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={daily.pointsArea}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={shortDate}
                    tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                  />
                  <YAxis tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="points" fill="rgba(201,168,76,0.75)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-wide text-ink-200/60">
                avg DO completion by week
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weekly}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line
                      type="monotone"
                      dataKey="completionPct"
                      stroke="#C9A84C"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#C9A84C' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-wide text-ink-200/60">
                DON’T violations by week
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="violations" fill="rgba(239,68,68,0.75)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-wide text-ink-200/60">
              points by week
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
                  />
                  <YAxis tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="points" fill="rgba(201,168,76,0.75)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="text-xs uppercase tracking-wide text-ink-200/60">
          DO habit consistency (
          {view === 'daily'
            ? `${Math.min(7, a.dates.length)} days`
            : `${Math.min(30, a.dates.length)} days`}
          )
        </div>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={view === 'daily' ? a.habitBars7 : a.habitBars}
              layout="vertical"
              margin={{ left: 40 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.08)" />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={130}
                tick={{ fill: 'rgba(233,231,226,0.6)', fontSize: 12 }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="rate" fill="rgba(201,168,76,0.75)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}

export default AnalyticsPage
