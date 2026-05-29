export function localISODate(d = new Date()) {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function addDaysISO(isoDate, deltaDays) {
  const [y, m, d] = String(isoDate).split('-').map((x) => Number(x))
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + deltaDays)
  return localISODate(dt)
}

/** Local calendar date (YYYY-MM-DD) when the user signed up. */
export function registrationDateISO(user) {
  if (!user?.created_at) return localISODate()
  return localISODate(new Date(user.created_at))
}

export function maxISO(a, b) {
  return a >= b ? a : b
}

export function rangeDaysISO(startISO, endISO) {
  const out = []
  let cur = String(startISO)
  const end = String(endISO)
  while (cur <= end) {
    out.push(cur)
    cur = addDaysISO(cur, 1)
  }
  return out
}

