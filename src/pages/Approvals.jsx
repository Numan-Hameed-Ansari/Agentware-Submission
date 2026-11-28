import { useState } from 'react'
import { ShieldAlert, ShieldCheck, Check, X, Clock } from 'lucide-react'
import { useInbox } from '../context/InboxContext.jsx'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/UI.jsx'
import Toast from '../components/Toast.jsx'

const TABS = ['Pending', 'Approved', 'Rejected', 'All']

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
      setToast({ msg: `Action ${decision === 'approve' ? 'approved & executed' : 'rejected'}. Logged to audit trail.` })
    } catch (err) {
      setToast({ msg: err.message || 'Action blocked by safety engine' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Safety & Approval Queue"
        sub="Sensitive actions (external replies, calendar bookings) are quarantined here until you explicitly approve them."
      >
        <Button
          variant={systemStatus.kill_switch_active ? 'dark' : 'ghost'}
          onClick={toggleKillSwitch}
          className={systemStatus.kill_switch_active ? 'bg-alert text-white hover:bg-alert/90' : 'border border-alert/40 text-alert'}
        >
          {systemStatus.kill_switch_active ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
          {systemStatus.kill_switch_active ? 'Kill Switch ENGAGED (Resume)' : 'Engage Kill Switch'}
        </Button>
      </PageHeader>

      {systemStatus.kill_switch_active && (
        <Card className="mb-4 border-l-4 border-alert bg-red-100/80">
          <p className="flex items-center gap-2 font-semibold text-alert">
            <ShieldAlert size={18} /> Emergency Kill Switch is Active
          </p>
          <p className="mt-1 text-sm text-ink/80">
            All autonomous agent runs and approval executions are halted until you disengage the Kill Switch.
          </p>
        </Card>
      )}

      <div className="mb-4 flex items-center justify-between gap-2">
        <Tabs items={TABS} value={tab} onChange={setTab} />
        <Chip tone="lime">{approvals.filter((a) => a.status === 'pending').length} pending</Chip>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          {filtered.length === 0 && (
            <Card>
              <p className="text-sm text-ink/70">
                No {tab.toLowerCase()} approvals. Click <b>Run Autonomous Cycle</b> in the top bar to triage unread emails and generate proposed actions.
              </p>
            </Card>
          )}
          {filtered.map((item) => (
            <Card key={item.id} className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone={item.risk_level === 'high' ? 'red' : 'lime'}>{item.risk_level} risk</Chip>
                <span className="break-all text-xs font-medium uppercase tracking-wide text-ink/60">{item.action_type}</span>
                <span className="ml-auto text-xs text-ink/50">{new Date(item.created_at).toLocaleString()}</span>
              </div>
              <p className="mt-2 break-words text-sm font-medium">{item.reason}</p>
              <pre className="mt-3 max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-canvas p-3 font-mono text-xs leading-relaxed text-ink/80">
                {JSON.stringify(item.payload, null, 2)}
              </pre>
              {item.status === 'pending' ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="dark"
                    disabled={busyId === item.id || systemStatus.kill_switch_active}
                    onClick={() => handleDecision(item.id, 'approve')}
                  >
                    <Check size={14} /> Approve & Execute
                  </Button>
                  <Button
                    disabled={busyId === item.id || systemStatus.kill_switch_active}
                    onClick={() => handleDecision(item.id, 'reject')}
                  >
                    <X size={14} /> Reject
                  </Button>
                </div>
              ) : (
                <div className="mt-3">
                  <Chip tone={item.status === 'approved' ? 'lime' : 'red'}>Status: {item.status}</Chip>
                </div>
              )}
            </Card>
          ))}
        </div>

        <Card className="h-fit min-w-0">
          <h2 className="flex items-center gap-2 font-semibold">
            <Clock size={16} /> Immutable Audit Trail
          </h2>
          <p className="mt-1 text-xs text-ink/60">Append-only safety ledger of all agent and operator actions.</p>
          <ul className="mt-4 space-y-2 text-xs">
            {auditLogs.length === 0 && <li className="text-ink/60">No audit entries recorded yet.</li>}
            {auditLogs.map((log) => (
              <li key={log.id} className="min-w-0 rounded-xl bg-canvas p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-all font-semibold">{log.action_type}</span>
                  <Chip tone={log.status.includes('blocked') || log.status.includes('rejected') ? 'red' : 'lime'}>
                    {log.status}
                  </Chip>
                </div>
                <p className="mt-1 break-words text-ink/60">
                  Actor: {log.actor} · {new Date(log.timestamp).toLocaleTimeString()}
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
