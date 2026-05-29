import { supabase } from './supabase.js'

const DEFAULT_HABITS = [
  // DO — Deen
  { name: 'Fajr Prayer', category: 'deen', type: 'do', is_timed: false },
  { name: 'Dhuhr Prayer', category: 'deen', type: 'do', is_timed: false },
  { name: 'Asr Prayer', category: 'deen', type: 'do', is_timed: false },
  { name: 'Maghrib Prayer', category: 'deen', type: 'do', is_timed: false },
  { name: 'Isha Prayer', category: 'deen', type: 'do', is_timed: false },
  {
    name: 'Read Quran',
    category: 'deen',
    type: 'do',
    is_timed: true,
    goal_seconds: 10 * 60,
  },
  {
    name: 'Morning Adhkar',
    category: 'deen',
    type: 'do',
    is_timed: true,
    goal_seconds: 5 * 60,
  },
  {
    name: 'Evening Adhkar',
    category: 'deen',
    type: 'do',
    is_timed: true,
    goal_seconds: 5 * 60,
  },
  {
    name: 'Dhikr / Tasbih',
    category: 'deen',
    type: 'do',
    is_timed: true,
    goal_seconds: 60,
  },
  { name: 'Pray Tahajjud', category: 'deen', type: 'do', is_timed: false },
  {
    name: 'Fast (Sunnah/Monday-Thursday)',
    category: 'deen',
    type: 'do',
    is_timed: false,
  },

  // DO — Health & Discipline
  {
    name: 'Workout / Strength Training',
    category: 'health',
    type: 'do',
    is_timed: true,
    goal_seconds: 30 * 60,
  },
  {
    name: 'Morning Sunlight Exposure',
    category: 'health',
    type: 'do',
    is_timed: true,
    goal_seconds: 10 * 60,
  },
  { name: 'Cold Shower', category: 'health', type: 'do', is_timed: false },
  { name: 'Sleep Before 11pm', category: 'health', type: 'do', is_timed: false },
  {
    name: 'Drink 8 glasses of water',
    category: 'health',
    type: 'do',
    is_timed: false,
  },
  {
    name: 'Read a beneficial book',
    category: 'mindset',
    type: 'do',
    is_timed: true,
    goal_seconds: 15 * 60,
  },
  {
    name: 'No phone 1hr after waking',
    category: 'mindset',
    type: 'do',
    is_timed: false,
  },
  {
    name: 'Gratitude journaling',
    category: 'mindset',
    type: 'do',
    is_timed: true,
    goal_seconds: 5 * 60,
  },

  // DON'Ts (track violation)
  { name: 'Watched Porn', category: 'mindset', type: 'dont', is_timed: false },
  { name: 'Masturbated', category: 'mindset', type: 'dont', is_timed: false },
  {
    name: 'Scrolled Social Media mindlessly (>30 min)',
    category: 'mindset',
    type: 'dont',
    is_timed: false,
  },
  {
    name: 'Played video games excessively (>1hr)',
    category: 'mindset',
    type: 'dont',
    is_timed: false,
  },
  { name: 'Ate junk food', category: 'health', type: 'dont', is_timed: false },
  { name: 'Smoked / Vaped', category: 'health', type: 'dont', is_timed: false },
  {
    name: 'Stayed up past midnight',
    category: 'health',
    type: 'dont',
    is_timed: false,
  },
  { name: 'Skipped workout', category: 'health', type: 'dont', is_timed: false },
  { name: 'Listened to music', category: 'mindset', type: 'dont', is_timed: false },
  {
    name: 'Wasted time on TikTok/YouTube shorts',
    category: 'mindset',
    type: 'dont',
    is_timed: false,
  },
  { name: 'Backbiting / Gheebah', category: 'mindset', type: 'dont', is_timed: false },
  {
    name: 'Missed a prayer intentionally',
    category: 'deen',
    type: 'dont',
    is_timed: false,
  },
  {
    name: 'Overconsumption of sugar/junk',
    category: 'health',
    type: 'dont',
    is_timed: false,
  },
  {
    name: 'Isolated self (no social interaction)',
    category: 'mindset',
    type: 'dont',
    is_timed: false,
  },
  {
    name: 'Procrastinated on important task',
    category: 'mindset',
    type: 'dont',
    is_timed: false,
  },
]

export async function ensureDefaultHabitsSeeded(userId) {
  const { count, error } = await supabase
    .from('habits')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .limit(1)

  if (error) throw error
  if ((count ?? 0) > 0) return false

  const rows = DEFAULT_HABITS.map((h, idx) => ({
    user_id: userId,
    name: h.name,
    category: h.category,
    type: h.type,
    is_timed: h.is_timed ?? false,
    goal_seconds: h.goal_seconds ?? null,
    is_active: true,
    sort_order: idx,
  }))

  const { error: insertError } = await supabase.from('habits').insert(rows)
  if (insertError) throw insertError
  return true
}

