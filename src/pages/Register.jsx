import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'

export function RegisterPage() {
  const { user, signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      const { data } = await signUp({ email, password })
      // If email confirmations are enabled, session may be null.
      if (!data?.session) {
        setInfo('Account created. Check your email to confirm, then sign in.')
      }
    } catch (err) {
      setError(err?.message || 'Failed to create account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-dvh bg-ink-950 text-ink-200">
      <div className="mx-auto flex max-w-md flex-col px-4 py-10">
        <div className="font-heading text-4xl font-semibold text-ink-100">
          Mizan
        </div>
        <div className="mt-1 text-sm text-ink-200/70">Create account</div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-soft backdrop-blur">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wide text-ink-200/60">
                Email
              </label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-ink-100 outline-none ring-gold-500/30 focus:ring-2"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-wide text-ink-200/60">
                Password
              </label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-ink-100 outline-none ring-gold-500/30 focus:ring-2"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              <div className="mt-1 text-xs text-ink-200/50">
                Minimum 6 characters.
              </div>
            </div>

            {error ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            {info ? (
              <div className="rounded-xl border border-gold-500/30 bg-gold-500/10 p-3 text-sm text-ink-100">
                {info}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gold-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-gold-400 disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create account'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm">
            <Link className="text-gold-400 hover:text-gold-500" to="/login">
              Already have an account?
            </Link>
            <div className="text-ink-200/60">Supabase Auth</div>
          </div>
        </div>
      </div>
    </div>
  )
}

