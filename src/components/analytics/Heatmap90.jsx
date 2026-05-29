function intensityClass(pct) {
  if (pct >= 90) return 'bg-gold-500'
  if (pct >= 70) return 'bg-gold-500/70'
  if (pct >= 50) return 'bg-gold-500/45'
  if (pct > 0) return 'bg-white/10'
  return 'bg-white/5'
}

export function Heatmap90({ dates, daySummariesByDate }) {
  // Render as 13 weeks x 7 days (approx 91 cells)
  const cells = dates.map((d) => {
    const s = daySummariesByDate.get(d)
    const pct = Math.round((s?.doRate ?? 0) * 100)
    return { date: d, pct }
  })

  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-2">
        {weeks.map((week, idx) => (
          <div key={idx} className="flex flex-col gap-2">
            {week.map((c) => (
              <div
                key={c.date}
                title={`${c.date} — ${c.pct}%`}
                className={[
                  'h-3 w-3 rounded-[3px] border border-white/10',
                  intensityClass(c.pct),
                ].join(' ')}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-ink-200/60">
        <span>Less</span>
        <div className="h-3 w-3 rounded-[3px] border border-white/10 bg-white/5" />
        <div className="h-3 w-3 rounded-[3px] border border-white/10 bg-white/10" />
        <div className="h-3 w-3 rounded-[3px] border border-white/10 bg-gold-500/45" />
        <div className="h-3 w-3 rounded-[3px] border border-white/10 bg-gold-500/70" />
        <div className="h-3 w-3 rounded-[3px] border border-white/10 bg-gold-500" />
        <span>More</span>
      </div>
    </div>
  )
}

