import { localISODate } from '../lib/date.js'
import { notifyPointsUpdated } from '../lib/pointsEvents.js'
import { supabase } from '../lib/supabase.js'

export async function resetToday({ userId }) {
  const today = localISODate()

  const { error: logsErr } = await supabase
    .from('habit_logs')
    .delete()
    .eq('user_id', userId)
    .eq('date', today)
  if (logsErr) throw logsErr

  const { error: pointsErr } = await supabase
    .from('point_events')
    .delete()
    .eq('user_id', userId)
    .eq('date', today)
  if (pointsErr) throw pointsErr

  notifyPointsUpdated()
  return today
}
