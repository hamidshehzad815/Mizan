import { useEffect, useMemo, useState } from 'react'
import { registrationDateISO } from '../lib/date.js'
import { supabase } from '../lib/supabase.js'
import { useAuth } from './useAuth.jsx'

export function useProfileSummary() {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const registeredDate = useMemo(() => registrationDateISO(user), [user])

  const [loading, setLoading] = useState(true)
  const [activeHabits, setActiveHabits] = useState(0)
  const [doHabits, setDoHabits] = useState(0)
  const [dontHabits, setDontHabits] = useState(0)
  const [totalPoints, setTotalPoints] = useState(0)
  const [daysTracked, setDaysTracked] = useState(0)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    queueMicrotask(() => {
      void (async () => {
        setLoading(true)
        try {
          const { data: habits, error: habitsErr } = await supabase
            .from('habits')
            .select('type,is_active')
            .eq('user_id', userId)
            .eq('is_active', true)
          if (habitsErr) throw habitsErr

          const { data: points, error: pointsErr } = await supabase
            .from('point_events')
            .select('date,points')
            .eq('user_id', userId)
            .gte('date', registeredDate)
          if (pointsErr) throw pointsErr

          const { data: logs, error: logsErr } = await supabase
            .from('habit_logs')
            .select('date')
            .eq('user_id', userId)
            .gte('date', registeredDate)
          if (logsErr) throw logsErr

          if (cancelled) return

          const list = habits ?? []
          setDoHabits(list.filter((h) => h.type === 'do').length)
          setDontHabits(list.filter((h) => h.type === 'dont').length)
          setActiveHabits(list.length)
          setTotalPoints((points ?? []).reduce((sum, r) => sum + (r.points ?? 0), 0))
          setDaysTracked(new Set((logs ?? []).map((l) => l.date)).size)
        } catch {
          if (!cancelled) {
            setActiveHabits(0)
            setDoHabits(0)
            setDontHabits(0)
            setTotalPoints(0)
            setDaysTracked(0)
          }
        } finally {
          if (!cancelled) setLoading(false)
        }
      })()
    })

    return () => {
      cancelled = true
    }
  }, [registeredDate, userId])

  return {
    loading,
    registeredDate,
    activeHabits,
    doHabits,
    dontHabits,
    totalPoints,
    daysTracked,
  }
}
