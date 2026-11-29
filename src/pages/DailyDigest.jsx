import { useState } from 'react'
import { Check, ShieldCheck } from 'lucide-react'
import { digest as fallbackDigest } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

const FRIENDLY_ACTIONS = {
  send_email: 'Prepared an email reply',
  draft_reply: 'Drafted a suggested reply',
  create_calendar_event: 'Prepared a calendar meeting invite',
  calendar_booking: 'Proposed a meeting time',
  triage_inbox: 'Sorted your inbox messages',
  kill_switch_on: 'Emergency Stop turned ON',
  kill_switch_off: 'Emergency Stop turned OFF',
}

const FRIENDLY_STATUS = {
  pending_approval: 'Waiting for your approval',
  executed: 'Completed',
  approved: 'Approved & sent',
  rejected: 'Declined by you',
  blocked_kill_switch: 'Stopped by Emergency Stop',
  success: 'Completed',
}

export default function DailyDigest() {
  const { digest: liveDigest } = useInbox()
  const [done, setDone] = useState([])
  const [focus, setFocus] = useState(true)
  const toggle = (d) => setDone((l) => (l.includes(d) ? l.filter((x) => x !== d) : [...l, d]))

  const stats = liveDigest
    ? [
        [String(liveDigest.urgent_items_count ?? 0), 'Urgent emails'],
        [String(liveDigest.pending_approvals_count ?? 0), 'Waiting for approval'],
        [String(liveDigest.upcoming_meetings_count ?? 0), 'Upcoming meetings'],
        [String(liveDigest.unanswered_followups_count ?? 0), 'Need follow-up'],
      ]
    : fallbackDigest.stats

  const highlights =
    liveDigest?.recent_agent_actions?.length > 0
      ? liveDigest.recent_agent_actions.slice(0, 6).map((a) => {
          const title = FRIENDLY_ACTIONS[a.action_type] || a.action_type.replace(/_/g, ' ')
          const statusText = FRIENDLY_STATUS[a.status] || a.status.replace(/_/g, ' ')
          return [
            `${title} — ${statusText}`,
            `Happened at ${new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          ]
        })
      : fallbackDigest.highlights

  return (
    <>
      <PageHeader
        title="Daily Digest"
        sub="A simple summary of what your AI assistant handled today and what still needs your quick decision."
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([n, label]) => (
          <Card key={label}><p className="text-3xl font-semibold">{n}</p><p className="text-sm text-ink/60">{label}</p></Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="font-semibold">What happened today</h2>
          <p className="mt-0.5 text-xs text-ink/60">Recent updates from your inbox, calendar, and AI assistant.</p>
          <ul className="mt-3 space-y-3">
            {highlights.map(([t, d], idx) => (
              <li key={`${t}-${idx}`} className="rounded-xl bg-canvas p-4"><p className="font-medium">{t}</p><p className="text-sm text-ink/70">{d}</p></li>
            ))}
          </ul>
        </Card>
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between"><h2 className="font-semibold">Your quick to-do list</h2><Chip tone="plum">{fallbackDigest.directives.length - done.length} left</Chip></div>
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
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={17} />Tomorrow's focus time</h2>
              <Button variant={focus ? 'dark' : 'ghost'} onClick={() => setFocus(!focus)}>{focus ? 'On' : 'Off'}</Button></div>
            <p className="mt-2 text-sm text-ink/70">Keep 9:30 – 11:30 AM free for deep work. Low-priority invites and notifications stay muted.</p>
          </Card>
        </div>
      </div>
    </>
  )
}
