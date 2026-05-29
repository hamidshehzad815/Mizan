import { useMemo, useState } from 'react'

function toSeconds(minutes) {
  const m = Number(minutes || 0)
  return Math.max(0, Math.round(m * 60))
}

function toMinutes(seconds) {
  const s = Number(seconds || 0)
  return s > 0 ? Math.round((s / 60) * 10) / 10 : 0
}

export function HabitForm({ initial, onSubmit, onCancel, submitting }) {
  // Parent should remount this form (via React `key`) when switching edit targets.
  const isEdit = Boolean(initial?.id)
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState(initial?.category ?? 'deen')
  const [type, setType] = useState(initial?.type ?? 'do')
  const [isTimed, setIsTimed] = useState(Boolean(initial?.is_timed))
  const [goalMinutes, setGoalMinutes] = useState(
    toMinutes(initial?.goal_seconds ?? 0),
  )

  const canTimed = type === 'do'
  const effectiveIsTimed = canTimed ? isTimed : false

  const payload = useMemo(() => {
    return {
      name,
      category,
      type,
      isTimed: effectiveIsTimed,
      goalSeconds: effectiveIsTimed ? toSeconds(goalMinutes) : null,
    }
  }, [category, effectiveIsTimed, goalMinutes, name, type])

  return (
    <div className="rounded-2xl border border-white/10 bg-ink-950 p-5 shadow-soft">
      <div className="font-heading text-xl font-semibold text-ink-100">
        {isEdit ? 'Edit habit' : 'Add habit'}
      </div>

      <div className="mt-4 grid gap-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-ink-200/60">
            Name
          </label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-ink-100 outline-none ring-gold-500/30 focus:ring-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Read Quran"
            required
          />
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="text-xs uppercase tracking-wide text-ink-200/60">
              Type
            </label>
            <select
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-ink-100 outline-none ring-gold-500/30 focus:ring-2"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="do">DO</option>
              <option value="dont">DON’T</option>
            </select>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wide text-ink-200/60">
              Category
            </label>
            <select
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-ink-100 outline-none ring-gold-500/30 focus:ring-2"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="deen">Deen</option>
              <option value="health">Health</option>
              <option value="mindset">Mindset</option>
            </select>
          </div>

          <div className="flex items-end gap-3">
            <label className="flex items-center gap-2 text-sm text-ink-200/80">
              <input
                type="checkbox"
                checked={effectiveIsTimed}
                disabled={!canTimed}
                onChange={(e) => setIsTimed(e.target.checked)}
              />
              Timed
            </label>
          </div>
        </div>

        {effectiveIsTimed ? (
          <div>
            <label className="text-xs uppercase tracking-wide text-ink-200/60">
              Goal (minutes)
            </label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-ink-100 outline-none ring-gold-500/30 focus:ring-2"
              type="number"
              min="0"
              step="0.5"
              value={goalMinutes}
              onChange={(e) => setGoalMinutes(e.target.value)}
            />
            <div className="mt-1 text-xs text-ink-200/50">
              Timers are in seconds internally.
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => onSubmit(payload)}
          disabled={submitting || !name.trim()}
          className="rounded-xl bg-gold-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-gold-400 disabled:opacity-60"
        >
          {submitting ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-ink-100 transition hover:bg-white/10"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

