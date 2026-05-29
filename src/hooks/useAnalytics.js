import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import {
  addDaysISO,
  localISODate,
  maxISO,
  rangeDaysISO,
  registrationDateISO,
} from '../lib/date.js'
import { useAuth } from './useAuth.jsx'

function computeDaySummary({ habitsById, logsForDay }) {
  let doTotal = 0
  let doDone = 0
  let dontTotal = 0
  let dontViolated = 0

  const category = {
    deen: { doTotal: 0, doDone: 0 },
    health: { doTotal: 0, doDone: 0 },
    mindset: { doTotal: 0, doDone: 0 },
  }

  for (const log of logsForDay) {
    const habit = habitsById.get(log.habit_id)
    if (!habit || habit.is_active === false) continue

    if (habit.type === 'do') {
      doTotal++
      if (log.completed) doDone++
      if (category[habit.category]) {
        category[habit.category].doTotal++
        if (log.completed) category[habit.category].doDone++
      }
    } else if (habit.type === 'dont') {
      dontTotal++
      if (log.completed) dontViolated++
    }
  }

  const doRate = doTotal ? doDone / doTotal : 0
  return {
    doTotal,
    doDone,
    dontTotal,
    dontViolated,
    doRate,
    category,
  }
}

function buildHabitBars({ logs, habits, habitsById, dateList }) {
  const doHabits = habits.filter((h) => h.type === 'do' && h.is_active !== false)
  const perHabit = new Map(doHabits.map((h) => [h.id, { habit: h, done: 0, total: 0 }]))
  const dateSet = new Set(dateList)
  for (const l of logs) {
    if (!dateSet.has(l.date)) continue
    const h = habitsById.get(l.habit_id)
    if (!h || h.type !== 'do' || h.is_active === false) continue
    const bucket = perHabit.get(h.id)
    if (!bucket) continue
    bucket.total++
    if (l.completed) bucket.done++
  }
  return Array.from(perHabit.values())
    .map((x) => ({
      name: x.habit.name,
      rate: x.total ? Math.round((x.done / x.total) * 100) : 0,
    }))
    .sort((a, b) => a.rate - b.rate)
}

function computeStreak(daySummariesByDate) {
  // Rule: consecutive days with >70% DO completion AND 0 DON'T violated.
  const dates = Array.from(daySummariesByDate.keys())
    .sort()
    .filter((d) => {
      const s = daySummariesByDate.get(d)
      return s.doTotal > 0 || s.dontTotal > 0
    })
  if (!dates.length) return { bestStreak: 0, currentStreak: 0 }
  let best = 0
  let current = 0
  let currentTail = 0

  for (const date of dates) {
    const s = daySummariesByDate.get(date)
    const qualifies = s.doRate > 0.7 && s.dontViolated === 0
    current = qualifies ? current + 1 : 0
    if (current > best) best = current
  }

  // current streak must end at latest date we have in range
  const last = dates[dates.length - 1]
  for (let i = dates.length - 1; i >= 0; i--) {
    const date = dates[i]
    const s = daySummariesByDate.get(date)
    const qualifies = s.doRate > 0.7 && s.dontViolated === 0
    if (!qualifies) break
    currentTail++
    if (date === last) {
      // keep counting backwards; last just anchors the streak
    }
  }

  return { bestStreak: best, currentStreak: currentTail }
}

export function useAnalytics({ days = 90, startDate: startOverride, endDate: endOverride } = {}) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const registeredDate = useMemo(
    () => registrationDateISO(user),
    [user],
  )

  const endDate = useMemo(() => endOverride ?? localISODate(), [endOverride])
  const startDate = useMemo(() => {
    const windowStart = startOverride ?? addDaysISO(endDate, -(days - 1))
    return maxISO(windowStart, registeredDate)
  }, [days, endDate, registeredDate, startOverride])
  const dates = useMemo(() => rangeDaysISO(startDate, endDate), [endDate, startDate])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [habits, setHabits] = useState([])
  const [logs, setLogs] = useState([])
  const [pointEvents, setPointEvents] = useState([])

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const { data: habitsData, error: habitsError } = await supabase
          .from('habits')
          .select('id,name,category,type,is_timed,goal_seconds,is_active,sort_order,created_at')
          .eq('user_id', userId)
        if (habitsError) throw habitsError

        const { data: logsData, error: logsError } = await supabase
          .from('habit_logs')
          .select('habit_id,date,completed,seconds_done')
          .eq('user_id', userId)
          .gte('date', startDate)
          .lte('date', endDate)
        if (logsError) throw logsError

        const { data: pointsData, error: pointsError } = await supabase
          .from('point_events')
          .select('date,points')
          .eq('user_id', userId)
          .gte('date', startDate)
          .lte('date', endDate)
        if (pointsError) throw pointsError

        if (cancelled) return
        setHabits(habitsData ?? [])
        setLogs(logsData ?? [])
        setPointEvents(pointsData ?? [])
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load analytics.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [endDate, startDate, userId])

  const computed = useMemo(() => {
    const habitsById = new Map(habits.map((h) => [h.id, h]))

    const logsByDate = new Map()
    for (const d of dates) logsByDate.set(d, [])
    for (const l of logs) {
      if (!logsByDate.has(l.date)) continue
      logsByDate.get(l.date).push(l)
    }

    const daySummariesByDate = new Map()
    for (const d of dates) {
      daySummariesByDate.set(
        d,
        computeDaySummary({ habitsById, logsForDay: logsByDate.get(d) }),
      )
    }

    const { bestStreak, currentStreak } = computeStreak(daySummariesByDate)

    const completionLine = dates.map((d) => {
      const s = daySummariesByDate.get(d)
      return { date: d, completionPct: Math.round(s.doRate * 100) }
    })

    const violationsLine = dates.map((d) => {
      const s = daySummariesByDate.get(d)
      return { date: d, violations: s.dontViolated }
    })

    const last7 = dates.slice(-7)
    const last30 = dates.slice(-30)
    const habitBars7 = buildHabitBars({ logs, habits, habitsById, dateList: last7 })
    const habitBars = buildHabitBars({ logs, habits, habitsById, dateList: last30 })

    const logs30 = logs.filter((l) => last30.includes(l.date))

    // category donut (last 30 days)
    const cat = { deen: { done: 0, total: 0 }, health: { done: 0, total: 0 }, mindset: { done: 0, total: 0 } }
    for (const l of logs30) {
      const h = habitsById.get(l.habit_id)
      if (!h || h.type !== 'do' || h.is_active === false) continue
      if (!cat[h.category]) continue
      cat[h.category].total++
      if (l.completed) cat[h.category].done++
    }
    const categoryDonut = Object.entries(cat).map(([k, v]) => ({
      category: k,
      completionPct: v.total ? Math.round((v.done / v.total) * 100) : 0,
    }))

    // points cumulative
    const pointsByDate = new Map(dates.map((d) => [d, 0]))
    for (const pe of pointEvents) {
      if (pe.date < registeredDate) continue
      if (!pointsByDate.has(pe.date)) continue
      pointsByDate.set(pe.date, pointsByDate.get(pe.date) + (pe.points ?? 0))
    }
    const pointsArea = []
    for (const d of dates) {
      const prevTotal = pointsArea.length ? pointsArea[pointsArea.length - 1].total : 0
      const pts = pointsByDate.get(d) ?? 0
      pointsArea.push({ date: d, points: pts, total: prevTotal + pts })
    }

    const weeklySeries = []
    for (let i = 0; i < dates.length; i += 7) {
      const chunk = dates.slice(i, i + 7)
      if (!chunk.length) continue
      let doRateSum = 0
      let activeDays = 0
      let violations = 0
      let points = 0
      for (const d of chunk) {
        const s = daySummariesByDate.get(d)
        if (s.doTotal > 0) {
          doRateSum += s.doRate
          activeDays++
        }
        violations += s.dontViolated
        points += pointsByDate.get(d) ?? 0
      }
      weeklySeries.push({
        weekStart: chunk[0],
        weekEnd: chunk[chunk.length - 1],
        label: chunk[0].slice(5),
        completionPct: activeDays
          ? Math.round((doRateSum / activeDays) * 100)
          : 0,
        activeDays,
        violations,
        points,
      })
    }

    const totalPoints = dates.reduce((sum, d) => sum + (pointsByDate.get(d) ?? 0), 0)

    return {
      registeredDate,
      startDate,
      endDate,
      dates,
      totalPoints,
      daySummariesByDate,
      currentStreak,
      bestStreak,
      completionLine,
      violationsLine,
      habitBars,
      habitBars7,
      categoryDonut,
      pointsArea,
      weeklySeries,
    }
  }, [dates, endDate, habits, logs, pointEvents, registeredDate, startDate])

  return { loading, error, habits, logs, ...computed }
}

