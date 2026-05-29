import {
  addDaysISO,
  localISODate,
  maxISO,
  rangeDaysISO,
  registrationDateISO,
} from './date.js'
import { notifyPointsUpdated } from './pointsEvents.js'
import { missedDoPenaltyPoints } from './points.js'
import { supabase } from './supabase.js'

function penaltyReason(habitId, date, points) {
  return `points:missed_do:sub:${habitId}:${date}:${Math.abs(points)}`
}

export async function applyMissedDoPenalties({
  userId,
  lookbackDays = 7,
  registeredAt,
} = {}) {
  const today = localISODate()
  const registeredDate = registeredAt
    ? registrationDateISO({ created_at: registeredAt })
    : today
  const start = maxISO(addDaysISO(today, -lookbackDays), registeredDate)
  const end = addDaysISO(today, -1) // only past days
  if (end < start) return { applied: 0 }

  const days = rangeDaysISO(start, end)

  const { data: doHabits, error: habitsErr } = await supabase
    .from('habits')
    .select('id,is_timed,type,is_active')
    .eq('user_id', userId)
    .eq('is_active', true)
    .eq('type', 'do')
  if (habitsErr) throw habitsErr

  if (!doHabits?.length) return { applied: 0 }

  const { data: logs, error: logsErr } = await supabase
    .from('habit_logs')
    .select('habit_id,date,completed')
    .eq('user_id', userId)
    .gte('date', start)
    .lte('date', end)
  if (logsErr) throw logsErr

  const completedSet = new Set(
    (logs ?? [])
      .filter((l) => l.completed)
      .map((l) => `${l.habit_id}__${l.date}`),
  )

  let applied = 0

  for (const date of days) {
    for (const h of doHabits) {
      const key = `${h.id}__${date}`
      if (completedSet.has(key)) continue

      const pts = missedDoPenaltyPoints(h)
      const reason = penaltyReason(h.id, date, pts)

      const { count, error: existsErr } = await supabase
        .from('point_events')
        .select('id', { head: true, count: 'exact' })
        .eq('user_id', userId)
        .eq('date', date)
        .eq('reason', reason)
        .limit(1)

      if (existsErr) throw existsErr
      if ((count ?? 0) > 0) continue

      const { error: insErr } = await supabase.from('point_events').insert({
        user_id: userId,
        habit_id: h.id,
        points: pts,
        reason,
        date,
      })
      if (insErr) throw insErr
      applied++
    }
  }

  if (applied > 0) notifyPointsUpdated()

  return { applied }
}

