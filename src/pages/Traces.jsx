import { useState } from 'react'
import { Activity, Play, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { useInbox } from '../context/InboxContext.jsx'
import { api } from '../services/api.js'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

const FRIENDLY_STEPS = {
  sanitize: 'Checked incoming emails for unsafe instructions',
  triage: 'Sorted emails by urgency and topic',
  reply: 'Prepared suggested email replies',
  calendar: 'Checked calendar for meeting conflicts',
  safety_gate: 'Held sensitive actions for your approval',
}

function friendlyStepName(raw) {
  if (!raw) return 'AI Step'
  const lower = raw.toLowerCase()
  for (const [k, label] of Object.entries(FRIENDLY_STEPS)) {
    if (lower.includes(k)) return label
  }
  return raw.replace(/_/g, ' ')
}

export default function Traces() {
  const { traces, runningAgent, runAutonomousCycle, systemStatus } = useInbox()
  const [selectedTrace, setSelectedTrace] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  const inspectTrace = async (id) => {
    setLoadingDetail(true)
    try {
      const detail = await api.getTraceDetail(id)
      setSelectedTrace(detail)
    } finally {
      setLoadingDetail(false)
    }
  }

  return (
    <>
      <PageHeader
        title="AI Activity Log"
        sub="See step-by-step what your AI assistant checked, filtered for safety, and prepared during each run."
      >
        <Button
          variant="dark"
          disabled={runningAgent || systemStatus.kill_switch_active}
          onClick={runAutonomousCycle}
        >
          <Play size={15} /> {runningAgent ? 'Running Cycle...' : 'Run Autonomous Cycle'}
        </Button>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="min-w-0 space-y-3">
          {traces.length === 0 && (
            <Card>
              <p className="text-sm text-ink/70">
                No AI runs recorded yet. Click <b>Run Autonomous Cycle</b> above to let the assistant scan your inbox and show its work here.
              </p>
            </Card>
          )}
          {traces.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => inspectTrace(t.id)}
              className={`w-full min-w-0 rounded-xl border border-ink/10 p-4 text-left transition-colors ${
                selectedTrace?.id === t.id ? 'bg-mint' : 'bg-surface hover:bg-mint/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink/70">Run #{traces.length - idx}</span>
                <Chip tone={t.status === 'halted' ? 'red' : 'lime'}>
                  {t.status === 'halted' ? 'Stopped for safety' : 'Completed'}
                </Chip>
              </div>
              <p className="mt-2 break-words text-sm font-medium">{t.summary || 'Checked inbox and prepared suggested actions'}</p>
              <p className="mt-1 break-words text-xs text-ink/60">
                Started by: {t.trigger === 'manual' ? 'You' : t.trigger} · {new Date(t.started_at).toLocaleString()}
              </p>
            </button>
          ))}
        </div>

        <Card className="h-fit min-w-0">
          <h2 className="flex items-center gap-2 font-semibold">
            <Activity size={17} /> Step-by-Step Breakdown
          </h2>
          {loadingDetail && <p className="mt-3 text-sm text-ink/60">Loading details...</p>}
          {!loadingDetail && !selectedTrace && (
            <p className="mt-3 text-sm text-ink/60">Click any run on the left to see each step the AI took.</p>
          )}
          {!loadingDetail && selectedTrace && (
            <div className="mt-4 min-w-0 space-y-3">
              <div className="min-w-0 break-words rounded-xl bg-canvas p-3 text-xs space-y-1">
                <p><b>Status:</b> {selectedTrace.status === 'halted' ? 'Stopped by Emergency Stop' : 'Completed successfully'}</p>
                <p><b>What happened:</b> {selectedTrace.summary}</p>
              </div>
              <ol className="space-y-2">
                {(selectedTrace.steps || []).map((step, i) => (
                  <li key={i} className="min-w-0 rounded-xl bg-mint/60 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-semibold">
                        {step.status === 'blocked' ? <ShieldAlert size={14} className="text-alert" /> : <CheckCircle2 size={14} className="text-olive" />}
                        {i + 1}. {friendlyStepName(step.step)}
                      </span>
                      {step.duration_ms !== undefined && <span className="text-ink/60">{step.duration_ms} ms</span>}
                    </div>
                    {step.detail && (
                      <p className="mt-1 break-words text-ink/80">
                        {typeof step.detail === 'string'
                          ? step.detail
                          : Object.entries(step.detail)
                              .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`)
                              .join(' · ')}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
