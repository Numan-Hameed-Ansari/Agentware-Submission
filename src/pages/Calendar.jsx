import { useMemo, useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Check, Send } from 'lucide-react'
import { meetings, dayMarkers, schedule } from '../data/data.js'
import { addDays, startOfWeek, isoKey, isoWeek, rangeTitle } from '../utils/dates.js'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

const markerStyle = { conflict: 'bg-red-200 text-alert', busy: 'bg-lime text-badge-ink' }

export default function Calendar() {
  const meeting = meetings[0]
  const [slot, setSlot] = useState(meeting.options[0])
  const [sent, setSent] = useState(false)
  const [offset, setOffset] = useState(0) // weeks away from the current week

  const today = useMemo(() => new Date(), [])
  const todayKey = isoKey(today)
  const markers = useMemo(
    () => Object.fromEntries(Object.entries(dayMarkers).map(([n, m]) => [isoKey(addDays(today, +n)), m])),
    [today]
  )

  const monday = startOfWeek(addDays(today, offset * 7))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))

  return (
    <>
      <PageHeader title="Calendar Intelligence" sub="Meeting requests parsed from your inbox, checked against your calendar for conflicts." />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="border-l-4 border-alert">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">Sync with {meeting.who}</h2>
            <Chip tone="red">Action required</Chip>
          </div>
          <p className="mt-3 rounded-xl bg-mint p-3 text-sm"><b>{meeting.title}</b> · {meeting.requested}<br /><i>"{meeting.ask}"</i></p>
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-100 p-3 text-sm text-alert"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{meeting.conflict}</p>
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
          <div className="mt-4 flex justify-end gap-2">
            <Button>Propose via email</Button>
            <Button variant="dark" onClick={() => setSent(true)} disabled={sent}>
              {sent ? <Check size={15} /> : <Send size={15} />}{sent ? 'Invite sent' : 'Confirm & send invite'}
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
          <p className="mt-5 text-sm font-medium">Tomorrow, {addDays(today, 1).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          <ul className="mt-2 space-y-2 text-sm">
            {schedule.map((s) => (
              <li key={s.title} className={`rounded-xl p-3 ${s.state === 'Conflict' ? 'bg-red-100 text-alert' : 'bg-mint/60 text-ink'}`}>
                <p className="font-medium">{s.title}</p><p className="text-xs opacity-70">{s.time} · {s.state}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}
