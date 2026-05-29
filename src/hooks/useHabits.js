import { useCallback, useEffect, useMemo, useState } from 'react'
import { localISODate } from '../lib/date.js'
import { notifyPointsUpdated } from '../lib/pointsEvents.js'
import { pointsDeltaForChange, reasonForPointEvent } from '../lib/points.js'
import { supabase } from '../lib/supabase.js'
import { useAuth } from './useAuth.jsx'

function logKey(habitId, date) {
  return `${habitId}__${date}`
}

export function useHabits() {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const today = useMemo(() => localISODate(), [])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [habits, setHabits] = useState([])
  const [logsByKey, setLogsByKey] = useState({})

  const refresh = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError('')
    try {
      let { data: habitsData, error: habitsError } = await supabase
        .from('habits')
        .select(
          'id,name,category,type,is_timed,goal_seconds,is_active,sort_order,created_at',
        )
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('sort_order', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true })

      // If sort_order migration wasn't applied yet, fall back gracefully.
      if (habitsError && /sort_order/i.test(habitsError.message ?? '')) {
        const fallback = await supabase
          .from('habits')
          .select(
            'id,name,category,type,is_timed,goal_seconds,is_active,created_at',
          )
          .eq('user_id', userId)
          .eq('is_active', true)
          .order('created_at', { ascending: true })
        habitsData = fallback.data
        habitsError = fallback.error
      }

      if (habitsError) throw habitsError

      const habitIds = (habitsData ?? []).map((h) => h.id)
      let logsData = []
      if (habitIds.length > 0) {
        const { data, error: logsError } = await supabase
          .from('habit_logs')
          .select('id,habit_id,date,completed,seconds_done')
          .eq('user_id', userId)
          .eq('date', today)
          .in('habit_id', habitIds)

        if (logsError) throw logsError
        logsData = data ?? []
      }

      const nextLogsByKey = {}
      for (const l of logsData) nextLogsByKey[logKey(l.habit_id, l.date)] = l

      // Create missing logs for today (idempotent via unique constraint).
      const missing = (habitsData ?? [])
        .filter((h) => !nextLogsByKey[logKey(h.id, today)])
        .map((h) => ({
          user_id: userId,
          habit_id: h.id,
          date: today,
          completed: false,
          seconds_done: null,
        }))

      if (missing.length > 0) {
        const { error: insertError } = await supabase
          .from('habit_logs')
          .insert(missing, { returning: 'minimal' })
        if (insertError) {
          // If another client inserted them concurrently, ignore conflict.
          // Supabase returns a generic error for conflicts unless handled server-side.
        }

        // Re-fetch logs so UI is consistent.
        const { data: logsAfter, error: logsAfterError } = await supabase
          .from('habit_logs')
          .select('id,habit_id,date,completed,seconds_done')
          .eq('user_id', userId)
          .eq('date', today)
          .in('habit_id', habitIds)
        if (logsAfterError) throw logsAfterError

        for (const l of logsAfter ?? [])
          nextLogsByKey[logKey(l.habit_id, l.date)] = l
      }

      setHabits(habitsData ?? [])
      setLogsByKey(nextLogsByKey)
    } catch (e) {
      setError(e?.message || 'Failed to load habits.')
    } finally {
      setLoading(false)
    }
  }, [today, userId])

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      refresh()
    })
    return () => {
      cancelled = true
    }
  }, [refresh, userId])

  const doHabits = useMemo(() => habits.filter((h) => h.type === 'do'), [habits])
  const dontHabits = useMemo(
    () => habits.filter((h) => h.type === 'dont'),
    [habits],
  )

  const getLog = useCallback(
    (habitId) => logsByKey[logKey(habitId, today)] ?? null,
    [logsByKey, today],
  )

  const setCompleted = useCallback(
    async ({ habit, habitId, completed, secondsDone = null }) => {
      if (!userId) return
      const resolvedHabitId = habit?.id ?? habitId
      const key = logKey(resolvedHabitId, today)
      const prevLog = logsByKey[key] ?? null

      // DON'T rule: once violated, it cannot be undone for the day.
      const habitDefForRule = habit ?? habits.find((h) => h.id === resolvedHabitId)
      if (
        habitDefForRule?.type === 'dont' &&
        Boolean(prevLog?.completed) === true &&
        completed === false
      ) {
        return
      }

      const nextLog = {
        ...(prevLog ?? { habit_id: resolvedHabitId, date: today }),
        habit_id: resolvedHabitId,
        date: today,
        completed,
        seconds_done: secondsDone,
      }

      // Optimistic UI update
      setLogsByKey((prev) => ({
        ...prev,
        [key]: nextLog,
      }))

      const { error: upsertError } = await supabase.from('habit_logs').upsert(
        {
          user_id: userId,
          habit_id: resolvedHabitId,
          date: today,
          completed,
          seconds_done: secondsDone,
        },
        { onConflict: 'user_id,habit_id,date' },
      )

      if (upsertError) {
        // revert by reloading server state
        await refresh()
        throw upsertError
      }

      // Points: compute delta based on transition and record an idempotent point_event.
      const habitDef = habit ?? habits.find((h) => h.id === resolvedHabitId)
      if (habitDef) {
        const delta = pointsDeltaForChange({
          habit: habitDef,
          prevLog,
          nextLog,
        })
        if (delta !== 0) {
          const reason = reasonForPointEvent({ habit: habitDef, date: today, delta })
          const { count } = await supabase
            .from('point_events')
            .select('id', { head: true, count: 'exact' })
            .eq('user_id', userId)
            .eq('date', today)
            .eq('reason', reason)
            .limit(1)

          if ((count ?? 0) === 0) {
            await supabase.from('point_events').insert({
              user_id: userId,
              habit_id: habitDef.id,
              points: delta,
              reason,
              date: today,
            })
            notifyPointsUpdated()
          }
        }
      }
    },
    [habits, logsByKey, refresh, today, userId],
  )

  return {
    today,
    loading,
    error,
    habits,
    doHabits,
    dontHabits,
    getLog,
    refresh,
    setCompleted,
  }
}

