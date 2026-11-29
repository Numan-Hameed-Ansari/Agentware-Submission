import { useState } from 'react'
import { Check, ShieldCheck } from 'lucide-react'
import { digest as fallbackDigest } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

export default function DailyDigest() {
  const { digest: liveDigest } = useInbox()
  const [done, setDone] = useState([])
  const [focus, setFocus] = useState(true)
  const toggle = (d) => setDone((l) => (l.includes(d) ? l.filter((x) => x !== d) : [...l, d]))

  const stats = liveDigest
    ? [
        [String(liveDigest.urgent_items_count ?? 0), 'Urgent items'],
        [String(liveDigest.pending_approvals_count ?? 0), 'Pending approvals'],
        [String(liveDigest.upcoming_meetings_count ?? 0), 'Upcoming meetings'],
        [String(liveDigest.unanswered_followups_count ?? 0), 'Open follow-ups'],
      ]
    : fallbackDigest.stats

  const highlights =
    liveDigest?.recent_agent_actions?.length > 0
      ? liveDigest.recent_agent_actions.map((a) => [
          `${a.action_type} (${a.status})`,
          `Logged at ${new Date(a.timestamp).toLocaleString()}`,
        ])
      : fallbackDigest.highlights

  return (
    <>
      <PageHeader
        title="Executive Briefing"
        sub={liveDigest?.summary || "Automated evening summary of what moved today and what still needs you."}
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([n, label]) => (
          <Card key={label}><p className="text-3xl font-semibold">{n}</p><p className="text-sm text-ink/60">{label}</p></Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="font-semibold">Today's highlights & recent agent actions</h2>
          <ul className="mt-3 space-y-3">
            {highlights.map(([t, d], idx) => (
              <li key={`${t}-${idx}`} className="rounded-xl bg-canvas p-4"><p className="font-medium">{t}</p><p className="text-sm text-ink/70">{d}</p></li>
            ))}
          </ul>
        </Card>
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between"><h2 className="font-semibold">Pending directives</h2><Chip tone="plum">{fallbackDigest.directives.length - done.length} remain</Chip></div>
            <ul className="mt-3 space-y-2">
              {fallbackDigest.directives.map((d) => (
                <li key={d}>
                  <button onClick={() => toggle(d)} className="flex w-full items-center gap-3 rounded-xl bg-canvas p-3 text-left text-sm">
                    <span className={`grid h-5 w-5 place-items-center rounded-full border ${done.includes(d) ? 'border-accent bg-accent text-accent-ink' : 'border-ink/30'}`}>{done.includes(d) && <Check size={12} />}</span>
                    <span className={done.includes(d) ? 'line-through opacity-50' : ''}>{d}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={17} />Tomorrow's focus block</h2>
              <Button variant={focus ? 'dark' : 'ghost'} onClick={() => setFocus(!focus)}>{focus ? 'On' : 'Off'}</Button></div>
            <p className="mt-2 text-sm text-ink/70">Protect 9:30 – 11:30 AM. Low-priority invites are declined and non-urgent pings silenced.</p>
          </Card>
        </div>
      </div>
    </>
  )
}
