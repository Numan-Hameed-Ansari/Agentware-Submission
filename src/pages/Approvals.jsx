import { useState } from 'react'
import { ShieldAlert, ShieldCheck, Check, X, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { useInbox } from '../context/InboxContext.jsx'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/UI.jsx'
import Toast from '../components/Toast.jsx'

const TABS = ['Pending', 'Approved', 'Rejected', 'All']

const ACTION_TITLES = {
  send_email: 'Send Email Reply',
  draft_reply: 'Send Suggested Reply',
  create_calendar_event: 'Book Calendar Meeting',
  calendar_booking: 'Book Calendar Meeting',
  forward_email: 'Forward Email',
}

const LOG_STATUS_LABELS = {
  pending_approval: 'Waiting for you',
  approved: 'Approved',
  executed: 'Completed',
  rejected: 'Declined',
  blocked_kill_switch: 'Stopped by Emergency Stop',
}

function PayloadSummary({ payload }) {
  const [showRaw, setShowRaw] = useState(false)
  if (!payload || typeof payload !== 'object') return null

  const entries = [
    payload.recipient || payload.to ? ['To', payload.recipient || payload.to] : null,
    payload.subject ? ['Subject', payload.subject] : null,
    payload.title ? ['Meeting', payload.title] : null,
    payload.start_time ? ['Time', new Date(payload.start_time).toLocaleString()] : null,
    payload.body_text || payload.body || payload.draft ? ['Message', payload.body_text || payload.body || payload.draft] : null,
  ].filter(Boolean)

  return (
    <div className="mt-3 rounded-xl bg-canvas p-3 text-xs">
      {entries.length > 0 ? (
        <dl className="space-y-1.5">
          {entries.map(([k, v]) => (
            <div key={k} className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="w-20 shrink-0 font-semibold text-ink/60">{k}:</dt>
              <dd className="whitespace-pre-wrap break-words text-ink/90">{String(v)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-ink/70">Action details ready for review.</p>
      )}
      <button
        type="button"
        onClick={() => setShowRaw((r) => !r)}
        className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-ink/50 hover:text-ink"
      >
        {showRaw ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {showRaw ? 'Hide technical details' : 'View technical details'}
      </button>
      {showRaw && (
        <pre className="mt-2 max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-surface p-2 font-mono text-[11px] text-ink/70">
          {JSON.stringify(payload, null, 2)}
        </pre>
      )}
    </div>
  )
}

export default function Approvals() {
  const { approvals, auditLogs, systemStatus, decideApproval, toggleKillSwitch } = useInbox()
  const [tab, setTab] = useState('Pending')
  const [toast, setToast] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const filtered = approvals.filter((a) =>
    tab === 'All' ? true : a.status.toLowerCase() === tab.toLowerCase()
  )

  const handleDecision = async (id, decision) => {
    setBusyId(id)
    try {
      await decideApproval(id, decision, `Decided via UI (${decision})`)
      setToast({ msg: decision === 'approve' ? 'Approved and completed! Saved to your activity history.' : 'Declined. The AI will not take this action.' })
    } catch (err) {
      setToast({ msg: err.message || 'Action blocked by safety engine' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Safety & Approvals"
        sub="Your AI assistant never sends emails or changes your calendar without asking first. Approve or decline each proposed action below."
      >
        <Button
          variant={systemStatus.kill_switch_active ? 'dark' : 'ghost'}
          onClick={toggleKillSwitch}
          className={systemStatus.kill_switch_active ? 'bg-alert text-white hover:bg-alert/90' : 'border border-alert/40 text-alert'}
        >
          {systemStatus.kill_switch_active ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
          {systemStatus.kill_switch_active ? 'Emergency Stop ON (Click to Resume)' : 'Emergency Stop'}
        </Button>
      </PageHeader>

      {systemStatus.kill_switch_active && (
        <Card className="mb-4 border-l-4 border-alert bg-red-100/80">
          <p className="flex items-center gap-2 font-semibold text-red-900">
            <ShieldAlert size={18} /> Emergency Stop is Active
          </p>
          <p className="mt-1 text-sm text-ink/80">
            All AI actions are paused for safety. Turn off Emergency Stop above whenever you are ready to continue.
          </p>
        </Card>
      )}

      <div className="mb-4 flex items-center justify-between gap-2">
        <Tabs items={TABS} value={tab} onChange={setTab} />
        <Chip tone="lime">{approvals.filter((a) => a.status === 'pending').length} waiting</Chip>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          {filtered.length === 0 && (
            <Card>
              <p className="text-sm text-ink/70">
                No {tab.toLowerCase()} requests right now. Click <b>Run Autonomous Cycle</b> in the top bar to let the AI check your inbox and suggest actions.
              </p>
            </Card>
          )}
          {filtered.map((item) => (
            <Card key={item.id} className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone={item.risk_level === 'high' ? 'red' : 'lime'}>
                  {item.risk_level === 'high' ? 'Needs Careful Review' : 'Standard Check'}
                </Chip>
                <span className="text-xs font-semibold text-ink/70">
                  {ACTION_TITLES[item.action_type] || item.action_type.replace(/_/g, ' ')}
                </span>
                <span className="ml-auto text-xs text-ink/50">{new Date(item.created_at).toLocaleString()}</span>
              </div>
              <p className="mt-2 break-words text-sm font-medium">{item.reason}</p>
              <PayloadSummary payload={item.payload} />
              {item.status === 'pending' ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="dark"
                    disabled={busyId === item.id || systemStatus.kill_switch_active}
                    onClick={() => handleDecision(item.id, 'approve')}
                  >
                    <Check size={14} /> Approve & Send
                  </Button>
                  <Button
                    disabled={busyId === item.id || systemStatus.kill_switch_active}
                    onClick={() => handleDecision(item.id, 'reject')}
                  >
                    <X size={14} /> Decline
                  </Button>
                </div>
              ) : (
                <div className="mt-3">
                  <Chip tone={item.status === 'approved' ? 'lime' : 'red'}>
                    {item.status === 'approved' ? 'Approved & Completed' : 'Declined'}
                  </Chip>
                </div>
              )}
            </Card>
          ))}
        </div>

        <Card className="h-fit min-w-0">
          <h2 className="flex items-center gap-2 font-semibold">
            <Clock size={16} /> Activity History
          </h2>
          <p className="mt-1 text-xs text-ink/60">Permanent record of every action approved, declined, or paused for safety.</p>
          <ul className="mt-4 space-y-2 text-xs">
            {auditLogs.length === 0 && <li className="text-ink/60">No activity recorded yet.</li>}
            {auditLogs.map((log) => (
              <li key={log.id} className="min-w-0 rounded-xl bg-canvas p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-words font-semibold">
                    {ACTION_TITLES[log.action_type] || log.action_type.replace(/_/g, ' ')}
                  </span>
                  <Chip tone={log.status.includes('blocked') || log.status.includes('rejected') ? 'red' : 'lime'}>
                    {LOG_STATUS_LABELS[log.status] || log.status.replace(/_/g, ' ')}
                  </Chip>
                </div>
                <p className="mt-1 break-words text-ink/60">
                  By: {log.actor === 'human_operator' ? 'You' : log.actor.replace(/_/g, ' ')} · {new Date(log.timestamp).toLocaleTimeString()}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}
