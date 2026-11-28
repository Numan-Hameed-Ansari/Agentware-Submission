import { Link } from 'react-router-dom'
import { Play, ShieldCheck, Activity } from 'lucide-react'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'
import { followUps, meetings } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'

export default function Dashboard() {
  const {
    emails,
    unread,
    pendingApprovalsCount,
    traces,
    runningAgent,
    runAutonomousCycle,
    lastRunResult,
    systemStatus,
  } = useInbox()
  const inbox = emails.filter((e) => e.folder === 'inbox')
  const tiles = [
    ['Unread emails', unread, '/inbox'],
    ['Urgent threads', inbox.filter((e) => e.category === 'Urgent').length, '/inbox'],
    ['Pending approvals', pendingApprovalsCount, '/approvals'],
    ['Open follow-ups', followUps.length, '/follow-ups'],
  ]
  return (
    <>
      <PageHeader
        title="Good evening, Operator"
        sub="Your MAINALYZER copilot triages incoming mail, isolates prompt injections, and queues sensitive actions for your approval."
      >
        <Button variant="dark" disabled={runningAgent || systemStatus.kill_switch_active} onClick={runAutonomousCycle}>
          <Play size={15} /> {runningAgent ? 'Running...' : 'Run Autonomous Cycle'}
        </Button>
      </PageHeader>

      {lastRunResult && (
        <Card className="mb-4 border-l-4 border-olive bg-mint/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">Latest Autonomous Run: {lastRunResult.trace_id}</p>
            <Chip tone="lime">{lastRunResult.status}</Chip>
          </div>
          <p className="mt-1 text-sm text-ink/80">{lastRunResult.summary}</p>
          <p className="mt-2 text-xs text-ink/60">
            Processed: {lastRunResult.processed_count} · Threats Flagged: {lastRunResult.threats_flagged} · Approvals Queued: {lastRunResult.approvals_generated}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([label, n, to]) => (
          <Link key={label} to={to}>
            <Card className="transition-colors hover:bg-mint">
              <p className="text-4xl font-semibold">{n}</p>
              <p className="mt-1 text-sm text-ink/60">{label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Needs your attention</h2>
          <ul className="mt-3 divide-y divide-ink/10">
            {inbox.filter((e) => !e.read).slice(0, 4).map((e) => (
              <li key={e.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{e.subject}</p>
                  <Chip tone={e.category === 'Urgent' ? 'red' : 'lime'}>{e.category}</Chip>
                </div>
                <p className="text-sm text-ink/60">{e.from} · {e.time}</p>
              </li>
            ))}
            {unread === 0 && <li className="py-3 text-sm text-ink/60">Inbox zero. Nothing needs you right now.</li>}
          </ul>
        </Card>

        <Card>
          <h2 className="font-semibold">Safety & Execution Status</h2>
          <div className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-canvas p-3">
              <span className="flex items-center gap-2 font-medium"><ShieldCheck size={16} /> Approval Queue</span>
              <Link to="/approvals" className="font-semibold text-olive underline">{pendingApprovalsCount} pending</Link>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-canvas p-3">
              <span className="flex items-center gap-2 font-medium"><Activity size={16} /> Execution Traces</span>
              <Link to="/traces" className="font-semibold text-olive underline">{traces.length} recorded</Link>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-canvas p-3">
              <span className="font-medium">Meeting Requests</span>
              <Link to="/calendar" className="font-semibold text-olive underline">{meetings.length} conflict check</Link>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
