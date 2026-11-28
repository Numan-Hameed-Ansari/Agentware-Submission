// Date helpers used by the calendar. All use local time.
export const addDays = (date, n) => {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

// Monday of the week containing `date`.
export const startOfWeek = (date) => addDays(date, -((date.getDay() + 6) % 7))

// Local YYYY-MM-DD key, safe to compare and use as a React key.
export const isoKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// ISO-8601 week number (weeks start Monday; week 1 contains the year's first Thursday).
export const isoWeek = (date) => {
  const t = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return Math.ceil(((t - yearStart) / 86400000 + 1) / 7)
}

// "September 2026", "Sep – Oct 2026" or "Dec 2026 – Jan 2027" for a run of days.
export const rangeTitle = (first, last) => {
  const fmt = (d, o) => d.toLocaleDateString('en-US', o)
  if (first.getFullYear() !== last.getFullYear())
    return `${fmt(first, { month: 'short', year: 'numeric' })} – ${fmt(last, { month: 'short', year: 'numeric' })}`
  if (first.getMonth() !== last.getMonth())
    return `${fmt(first, { month: 'short' })} – ${fmt(last, { month: 'short', year: 'numeric' })}`
  return fmt(first, { month: 'long', year: 'numeric' })
}
