function categoryLabel(category) {
  if (category === 'deen') return 'Deen'
  if (category === 'health') return 'Health'
  if (category === 'mindset') return 'Mindset'
  return category
}

export function DontCard({ habit, violated, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={violated}
      aria-pressed={violated}
      aria-label={
        violated
          ? `${habit.name} violated (locked for today)`
          : `Mark ${habit.name} as violated`
      }
      className={[
        'w-full rounded-2xl border px-4 py-3 text-left transition outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40 disabled:cursor-not-allowed disabled:opacity-70',
        violated
          ? 'border-red-500/40 bg-red-500/10'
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
            <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] font-semibold text-ink-200/70">
              Default: Clean
            </span>
          </div>
        </div>
        <div
          className={[
            'shrink-0 rounded-full px-3 py-1 text-xs font-semibold',
            violated ? 'bg-red-500 text-white' : 'bg-white/10 text-ink-200/80',
          ].join(' ')}
        >
          {violated ? 'Violated (locked)' : 'Clean'}
        </div>
      </div>
    </button>
  )
}

