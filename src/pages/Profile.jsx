import { useState } from 'react'
import { Calendar, Flame, ListChecks, LogOut, Mail, RotateCcw, Sparkles } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.jsx'
import { usePointsToday } from '../hooks/usePointsToday.js'
import { useProfileSummary } from '../hooks/useProfileSummary.js'
import { resetToday } from '../hooks/useProfileActions.js'

function formatJoinDate(user) {
  const createdAt = user?.created_at
  if (!createdAt) return '—'
  const d = new Date(createdAt)
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function userInitial(user) {
  const email = user?.email ?? ''
  const letter = email.trim().charAt(0).toUpperCase()
  return letter || 'M'
}

function StatCell({ label, value, loading }) {
  return (
    <div className="bg-ink-950 px-5 py-6 md:px-6 md:py-7">
      <div className="text-xs uppercase tracking-wide text-ink-200/60">{label}</div>
      <div className="mt-2 font-heading text-3xl text-ink-100">
        {loading ? '…' : value}
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-4 border-b border-white/10 py-5 last:border-b-0">
      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400">
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase tracking-wide text-ink-200/60">{label}</div>
        <div className="mt-1 text-base text-ink-100">{value}</div>
      </div>
    </div>
  )
}

export function ProfilePage() {
  const { user, signOut } = useAuth()
  const { points: pointsToday, loading: pointsLoading } = usePointsToday()
  const summary = useProfileSummary()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function onResetToday() {
    setErr('')
    setMsg('')
    const ok = window.confirm(
      'Reset today? This clears today’s habit logs and points. This cannot be undone.',
    )
    if (!ok) return

    setBusy(true)
    try {
      const date = await resetToday({ userId: user.id })
      setMsg(`Today (${date}) was reset. Open the dashboard to start fresh.`)
    } catch (e) {
      setErr(e?.message || 'Failed to reset today.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-gold-500/15 via-white/5 to-transparent">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 p-8 md:flex-row md:items-center md:p-10">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/15 font-heading text-4xl text-gold-300">
            {userInitial(user)}
          </div>
          <div className="min-w-0">
            <div className="font-heading text-3xl font-semibold text-ink-100 md:text-4xl">
              Profile
            </div>
            <div className="mt-2 truncate text-lg text-ink-100">{user?.email ?? '—'}</div>
            <div className="mt-1 text-sm text-ink-200/70">
              Member since {formatJoinDate(user)}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-2xl border border-white/10">
        <div className="grid grid-cols-2 bg-white/10 md:grid-cols-4">
          <StatCell
            label="Points today"
            value={pointsToday}
            loading={pointsLoading}
          />
          <StatCell
            label="All-time points"
            value={summary.totalPoints}
            loading={summary.loading}
          />
          <StatCell
            label="Active habits"
            value={summary.activeHabits}
            loading={summary.loading}
          />
          <StatCell
            label="Days tracked"
            value={summary.daysTracked}
            loading={summary.loading}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-xl font-semibold text-ink-100">Account</h2>
        <p className="mt-1 text-sm text-ink-200/70">
          Your Mizan account details.
        </p>
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-5 md:px-6">
          <InfoRow icon={Mail} label="Email" value={user?.email ?? '—'} />
          <InfoRow icon={Calendar} label="Joined" value={formatJoinDate(user)} />
          <InfoRow
            icon={ListChecks}
            label="Habits"
            value={
              summary.loading
                ? '…'
                : `${summary.doHabits} DO · ${summary.dontHabits} DON’T`
            }
          />
          <InfoRow
            icon={Flame}
            label="Tracking since"
            value={summary.registeredDate}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-xl font-semibold text-ink-100">
          Today’s progress
        </h2>
        <p className="mt-1 text-sm text-ink-200/70">
          Need a clean slate? Reset removes today’s logs and point events only.
          Past days are not affected.
        </p>
        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300">
              <RotateCcw size={20} />
            </div>
            <div>
              <div className="font-medium text-ink-100">Reset today</div>
              <div className="mt-1 text-sm text-ink-200/70">
                Clears habit completions and points for the current day.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onResetToday}
            disabled={busy}
            className="shrink-0 rounded-xl border border-red-500/40 bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-100 transition hover:bg-red-500/25 disabled:opacity-60"
          >
            {busy ? 'Resetting…' : 'Reset today'}
          </button>
        </div>
      </section>

      {msg ? (
        <div className="mt-6 rounded-2xl border border-gold-500/30 bg-gold-500/10 px-5 py-4 text-sm text-ink-100">
          {msg}
        </div>
      ) : null}
      {err ? (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-200">
          {err}
        </div>
      ) : null}

      <section className="mt-12 border-t border-white/10 pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 text-ink-200">
              <Sparkles size={20} className="text-gold-400/90" />
            </div>
            <div>
              <div className="font-medium text-ink-100">Mizan</div>
              <div className="mt-1 text-sm text-ink-200/70">
                Muslim self-improvement tracker · ميزان
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-ink-100 transition hover:bg-white/10"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </section>
    </div>
  )
}

export default ProfilePage
