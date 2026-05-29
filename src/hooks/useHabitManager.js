import { useCallback, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from './useAuth.jsx'

export function useHabitManager({ includeInactive = false } = {}) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [habits, setHabits] = useState([])

  const refresh = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError('')
    try {
      let q = supabase
        .from('habits')
        .select('id,name,category,type,is_timed,goal_seconds,is_active,sort_order,created_at')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true })

      if (!includeInactive) q = q.eq('is_active', true)

      const { data, error: e } = await q
      if (e) throw e
      setHabits(data ?? [])
    } catch (e) {
      setError(e?.message || 'Failed to load habits.')
    } finally {
      setLoading(false)
    }
  }, [includeInactive, userId])

  const addHabit = useCallback(
    async ({ name, category, type, isTimed, goalSeconds }) => {
      if (!userId) return
      setError('')

      const max = habits.reduce(
        (m, h) => (typeof h.sort_order === 'number' && h.sort_order > m ? h.sort_order : m),
        -1,
      )

      const payload = {
        user_id: userId,
        name: name.trim(),
        category,
        type,
        is_timed: isTimed,
        goal_seconds: isTimed ? Number(goalSeconds || 0) : null,
        is_active: true,
        sort_order: max + 1,
      }

      const { data, error: e } = await supabase.from('habits').insert(payload).select().single()
      if (e) throw e
      setHabits((prev) => [...prev, data])
      return data
    },
    [habits, userId],
  )

  const updateHabit = useCallback(async (id, patch) => {
    setError('')
    const { data, error: e } = await supabase
      .from('habits')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (e) throw e
    setHabits((prev) => prev.map((h) => (h.id === id ? data : h)))
    return data
  }, [])

  const softDeleteHabit = useCallback(
    async (id) => {
      await updateHabit(id, { is_active: false })
      setHabits((prev) => prev.filter((h) => h.id !== id))
    },
    [updateHabit],
  )

  const reorder = useCallback(
    async (orderedIds) => {
      // optimistic local update
      const byId = new Map(habits.map((h) => [h.id, h]))
      const next = orderedIds.map((id, idx) => ({ ...byId.get(id), sort_order: idx }))
      setHabits(next)

      // persist: one update per habit (good enough for now)
      // (Can be replaced with a SQL function for batch updates later.)
      await Promise.all(
        orderedIds.map((id, idx) =>
          supabase.from('habits').update({ sort_order: idx }).eq('id', id),
        ),
      )
    },
    [habits],
  )

  const doHabits = useMemo(() => habits.filter((h) => h.type === 'do'), [habits])
  const dontHabits = useMemo(() => habits.filter((h) => h.type === 'dont'), [habits])

  return {
    loading,
    error,
    habits,
    doHabits,
    dontHabits,
    refresh,
    addHabit,
    updateHabit,
    softDeleteHabit,
    reorder,
  }
}

