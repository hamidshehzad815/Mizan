import { useEffect, useMemo, useState } from 'react'
import { applyMissedDoPenalties } from '../lib/dailyCloseout.js'
import { ensureDefaultHabitsSeeded } from '../lib/seedHabits.js'
import { supabase } from '../lib/supabase.js'
import { AuthContext } from './authContext.jsx'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    let alive = true

    async function init() {
      const { data, error } = await supabase.auth.getSession()
      if (!alive) return
      if (error) {
        setSession(null)
      } else {
        setSession(data.session ?? null)
      }
      setLoading(false)
    }

    init()

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
    })

    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const userId = session?.user?.id
    if (!userId) return

    let cancelled = false
    ;(async () => {
      try {
        setSeeding(true)
        try {
          await ensureDefaultHabitsSeeded(userId)
        } catch (e) {
          // Don't crash the app if seeding fails (RLS/migration mismatch/etc).
          console.error('Default habit seeding failed:', e)
        }

        try {
          await applyMissedDoPenalties({
            userId,
            lookbackDays: 14,
            registeredAt: session.user.created_at,
          })
        } catch (e) {
          // Closeout is best-effort; failure should not block the app.
          console.error('Daily closeout failed:', e)
        }
      } finally {
        if (!cancelled) setSeeding(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [session?.user?.id, session?.user?.created_at])

  const value = useMemo(() => {
    const user = session?.user ?? null
    return {
      user,
      session,
      loading,
      seeding,
      signIn: async ({ email, password }) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        return data
      },
      signUp: async ({ email, password }) => {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        return data
      },
      signOut: async () => {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      },
    }
  }, [session, loading, seeding])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

