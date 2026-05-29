import { useCallback, useEffect, useMemo, useState } from 'react'
import { localISODate } from '../lib/date.js'
import { POINTS_UPDATED_EVENT } from '../lib/pointsEvents.js'
import { supabase } from '../lib/supabase.js'
import { useAuth } from './useAuth.jsx'

export function usePointsToday() {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const today = useMemo(() => localISODate(), [])

  const [loading, setLoading] = useState(true)
  const [points, setPoints] = useState(0)

  const fetchPoints = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('point_events')
      .select('points')
      .eq('user_id', userId)
      .eq('date', today)

    if (error) {
      setPoints(0)
    } else {
      setPoints((data ?? []).reduce((sum, r) => sum + (r.points ?? 0), 0))
    }
    setLoading(false)
  }, [today, userId])

  useEffect(() => {
    if (!userId) return

    queueMicrotask(() => {
      void fetchPoints()
    })

    function onPointsUpdated() {
      void fetchPoints()
    }

    window.addEventListener(POINTS_UPDATED_EVENT, onPointsUpdated)

    return () => {
      window.removeEventListener(POINTS_UPDATED_EVENT, onPointsUpdated)
    }
  }, [fetchPoints, userId])

  return { loading, points, today, refresh: fetchPoints }
}
