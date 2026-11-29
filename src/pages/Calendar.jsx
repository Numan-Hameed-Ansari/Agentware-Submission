import { useMemo, useState, useCallback, useEffect } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Check, Send, CheckCircle2, Plus, X } from 'lucide-react'
import { meetings, dayMarkers, schedule as seedSchedule } from '../data/data.js'
import { addDays, startOfWeek, isoKey, isoWeek, rangeTitle } from '../utils/dates.js'
import { api } from '../services/api.js'
import { useInbox } from '../context/InboxContext.jsx'
import Toast from '../components/Toast.jsx'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

const markerStyle = { conflict: 'bg-red-200 text-red-900', busy: 'bg-lime text-badge-ink' }
const SCHEDULE_STORAGE_KEY = 'mainalyzer_calendar_schedule'
const RESOLVED_STORAGE_KEY = 'mainalyzer_calendar_resolved'

export default function Calendar() {
  const { sendEmailMessage, refreshAll } = useInbox()
  const meeting = meetings[0]
  const [slot, setSlot] = useState(meeting.options[0])
  const [sent, setSent] = useState(() => {
    try {
      return localStorage.getItem(RESOLVED_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })
  const [scheduleList, setScheduleList] = useState(() => {
    try {
      const stored = localStorage.getItem(SCHEDULE_STORAGE_KEY)
      return stored ? JSON.parse(stored) : seedSchedule
    } catch {
      return seedSchedule
    }
  })
  const [offset, setOffset] = useState(0) // weeks away from the current week
  const [adding, setAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTime, setNewTime] = useState('')
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    try {
      localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(scheduleList))
    } catch {}
  }, [scheduleList])

  const today = useMemo(() => new Date(), [])
  const todayKey = isoKey(today)
  const markers = useMemo(() => {
    const base = Object.fromEntries(Object.entries(dayMarkers).map(([n, m]) => [isoKey(addDays(today, +n)), m]))
    if (sent) {
      const tomorrowKey = isoKey(addDays(today, 1))
      base[tomorrowKey] = 'busy'
    }
    return base
  }, [today, sent])

  const monday = startOfWeek(addDays(today, offset * 7))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))

  const handleConfirmInvite = async () => {
    // Parse chosen slot time for display
    const timePart = slot.includes(',') ? slot.split(',')[1].trim() : slot
    const dayLabel = slot.includes('Thursday') ? 'Thursday' : 'Tomorrow'

    const start = addDays(today, dayLabel === 'Thursday' ? 3 : 1)
    start.setHours(dayLabel === 'Thursday' ? 10 : 15, dayLabel === 'Thursday' ? 0 : 30, 0, 0)
    const end = new Date(start.getTime() + 45 * 60000)

    try {
      await api.createCalendarEvent({
        title: `${meeting.title} (${meeting.who})`,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        description: meeting.ask,
        location: 'Google Meet',
        attendees: ['me@work.com', 'marcus.vance@glacierlabs.io'],
      })
      await refreshAll()
    } catch {
      // Keep local update even if offline
    }

    setScheduleList((prev) => {
      const withoutConflict = prev.filter((item) => item.state !== 'Conflict')
      return [
        ...withoutConflict,
        {
          time: `${dayLabel}, ${timePart}`,
          title: `${meeting.title} · ${meeting.who}`,
          state: 'Confirmed',
        },
      ]
    })
    setSent(true)
    try {
      localStorage.setItem(RESOLVED_STORAGE_KEY, 'true')
    } catch {}
    setToast({ msg: `Conflict resolved! "${meeting.title}" added to your calendar for ${slot}.` })
  }

  const handleProposeEmail = async () => {
    await sendEmailMessage({
      to: meeting.who,
      subject: `Re: ${meeting.title} — Proposed Time`,
      body: `Hi Marcus,\n\nI have a conflict at 2:30 PM tomorrow, so I'd love to move our Architecture Review to ${slot}. Let me know if that works for you!\n\nBest,\nAlex`,
      actionType: 'Calendar Proposal',
    })
    setToast({ msg: `Proposed ${slot} to ${meeting.who} — saved in Inbox → Sent!` })
  }

  const handleAddCustomEvent = async (e) => {
    e.preventDefault()
    if (!newTitle.trim() || !newTime.trim()) return

    const start = addDays(today, 1)
    start.setHours(11, 0, 0, 0)
    const end = new Date(start.getTime() + 30 * 60000)

    try {
      await api.createCalendarEvent({
        title: newTitle.trim(),
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        description: 'Added via Calendar Intelligence',
        location: 'Calendar',
        attendees: ['me@work.com'],
      })
      await refreshAll()
    } catch {}

    setScheduleList((prev) => [
      ...prev,
      { time: newTime.trim(), title: newTitle.trim(), state: 'Confirmed' },
    ])
    setNewTitle('')
    setNewTime('')
    setAdding(false)
    setToast({ msg: `Added "${newTitle.trim()}" to your schedule!` })
  }

  return (
    <>
      <PageHeader title="Calendar Intelligence" sub="Meeting requests parsed from your inbox, checked against your calendar for conflicts." />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className={`border-l-4 ${sent ? 'border-olive' : 'border-alert'}`}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">Sync with {meeting.who}</h2>
            {sent ? (
              <Chip tone="lime"><CheckCircle2 size={12} className="mr-1" /> Conflict Resolved & Added</Chip>
            ) : (
              <Chip tone="red">Action required</Chip>
            )}
          </div>
          <p className="mt-3 rounded-xl bg-mint p-3 text-sm"><b>{meeting.title}</b> · {meeting.requested}<br /><i>"{meeting.ask}"</i></p>
          {!sent ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-100 p-3 text-sm text-red-900">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />{meeting.conflict}
            </p>
          ) : (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-lime/40 p-3 text-sm text-badge-ink">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />Scheduled for <b>{slot}</b> and added to your calendar.
            </p>
          )}
          <fieldset className="mt-4 space-y-2">
            <legend className="mb-1 text-sm font-medium">Suggested resolutions</legend>
            {meeting.options.map((o, i) => (
              <label key={o} className={`flex cursor-pointer items-center gap-3 rounded-xl p-3 ${slot === o ? 'bg-mint' : 'bg-canvas'}`}>
                <input type="radio" name="slot" checked={slot === o} onChange={() => { setSlot(o); setSent(false) }} />
                <span className="flex-1 text-sm">{o}</span>
                {i === 0 && <Chip>Recommended</Chip>}
              </label>
            ))}
          </fieldset>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button onClick={handleProposeEmail}>Propose via email</Button>
            <Button variant="dark" onClick={handleConfirmInvite} disabled={sent}>
              {sent ? <Check size={15} /> : <Send size={15} />}{sent ? 'Added to Calendar' : 'Confirm & send invite'}
            </Button>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{rangeTitle(days[0], days[6])}</p>
              <p className="text-sm text-ink/60">Week {isoWeek(monday)}</p>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" onClick={() => setOffset(0)} disabled={offset === 0}>Today</Button>
              <button aria-label="Previous week" onClick={() => setOffset(offset - 1)}><ChevronLeft /></button>
              <button aria-label="Next week" onClick={() => setOffset(offset + 1)}><ChevronRight /></button>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm">
            {days.map((d) => {
              const key = isoKey(d)
              return (
                <div key={key}>
                  <p className="text-xs text-ink/50">{d.toLocaleDateString('en-US', { weekday: 'narrow' })}</p>
                  <p className={`mt-1 rounded-xl py-2 ${markerStyle[markers[key]] ?? ''} ${key === todayKey ? 'ring-2 ring-olive' : ''}`}>{d.getDate()}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-5 flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Tomorrow, {addDays(today, 1).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
            <button
              type="button"
              onClick={() => setAdding((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-medium text-ink hover:bg-lime"
            >
              {adding ? <X size={12} /> : <Plus size={12} />} {adding ? 'Cancel' : 'Add event'}
            </button>
          </div>

          {adding && (
            <form onSubmit={handleAddCustomEvent} className="mt-2 space-y-2 rounded-xl bg-canvas p-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Event title (e.g., Product Sync)"
                className="w-full rounded-lg bg-surface px-3 py-1.5 text-sm outline-none"
              />
              <input
                type="text"
                required
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="Time (e.g., Tomorrow, 11:00 – 11:30 AM)"
                className="w-full rounded-lg bg-surface px-3 py-1.5 text-sm outline-none"
              />
              <Button type="submit" variant="dark" className="w-full justify-center">Save to Calendar</Button>
            </form>
          )}

          <ul className="mt-2 space-y-2 text-sm">
            {scheduleList.map((s, idx) => (
              <li key={`${s.title}-${idx}`} className={`rounded-xl p-3 ${s.state === 'Conflict' ? 'bg-red-100 text-red-900' : 'bg-mint/60 text-ink'}`}>
                <p className="font-medium">{s.title}</p><p className="text-xs opacity-75">{s.time} · {s.state}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}
