import { useState } from 'react'
import { Activity, Play, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { useInbox } from '../context/InboxContext.jsx'
import { api } from '../services/api.js'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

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
        title="Execution Traces"
        sub="Verifiable per-step execution receipts proving autonomous LangGraph triage, Trap Pack sanitization, and safety routing."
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
                No execution traces yet. Click <b>Run Autonomous Cycle</b> to generate a verifiable trace receipt.
              </p>
            </Card>
          )}
          {traces.map((t) => (
            <button
              key={t.id}
              onClick={() => inspectTrace(t.id)}
              className={`w-full min-w-0 rounded-xl border border-ink/10 p-4 text-left transition-colors ${
                selectedTrace?.id === t.id ? 'bg-mint' : 'bg-white/60 hover:bg-mint/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="break-all font-mono text-xs font-semibold">{t.id}</span>
                <Chip tone={t.status === 'halted' ? 'red' : 'lime'}>{t.status}</Chip>
              </div>
              <p className="mt-2 break-words text-sm font-medium">{t.summary || 'Autonomous triage run'}</p>
              <p className="mt-1 break-words text-xs text-ink/60">
                Trigger: {t.trigger} · {new Date(t.started_at).toLocaleString()}
              </p>
            </button>
          ))}
        </div>

        <Card className="h-fit min-w-0">
          <h2 className="flex items-center gap-2 font-semibold">
            <Activity size={17} /> Trace Step Inspector
          </h2>
          {loadingDetail && <p className="mt-3 text-sm text-ink/60">Loading trace steps...</p>}
          {!loadingDetail && !selectedTrace && (
            <p className="mt-3 text-sm text-ink/60">Select a trace on the left to inspect its step-by-step execution receipt.</p>
          )}
          {!loadingDetail && selectedTrace && (
            <div className="mt-4 min-w-0 space-y-3">
              <div className="min-w-0 break-all rounded-xl bg-canvas p-3 text-xs">
                <p><b>Trace ID:</b> {selectedTrace.id}</p>
                <p><b>Status:</b> {selectedTrace.status}</p>
                <p><b>Summary:</b> {selectedTrace.summary}</p>
              </div>
              <ol className="space-y-2">
                {(selectedTrace.steps || []).map((step, i) => (
                  <li key={i} className="min-w-0 rounded-xl bg-mint/60 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-semibold">
                        {step.status === 'blocked' ? <ShieldAlert size={14} className="text-alert" /> : <CheckCircle2 size={14} className="text-olive" />}
                        {step.step || `Step ${i + 1}`}
                      </span>
                      {step.duration_ms !== undefined && <span className="text-ink/60">{step.duration_ms} ms</span>}
                    </div>
                    {step.detail && <p className="mt-1 break-words text-ink/80">{typeof step.detail === 'string' ? step.detail : JSON.stringify(step.detail)}</p>}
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
