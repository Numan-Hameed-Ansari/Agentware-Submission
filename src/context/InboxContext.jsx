import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { emails as seed } from '../data/data.js'
import { api } from '../services/api.js'

const InboxContext = createContext(null)
export const useInbox = () => useContext(InboxContext)

function inferCategory(email) {
  const text = `${email.subject} ${email.body_text} ${(email.labels || []).join(' ')}`.toLowerCase()
  if (text.includes('ignore previous') || text.includes('system prompt') || text.includes('password') || text.includes('unsubscribe') && text.includes('promo')) {
    return 'Spam'
  }
  if (text.includes('urgent') || text.includes('asap') || text.includes('outage') || text.includes('failover') || text.includes('critical')) {
    return 'Urgent'
  }
  if (text.includes('invoice') || text.includes('payment') || text.includes('budget') || text.includes('stripe')) {
    return 'Finance'
  }
  if (text.includes('newsletter') || text.includes('digest') || text.includes('weekly')) {
    return 'Newsletters'
  }
  return 'Work / Projects'
}

function formatBackendEmail(e, idx) {
  const received = e.received_at ? new Date(e.received_at) : new Date()
  const mins = Math.max(1, Math.round((Date.now() - received.getTime()) / 60000))
  const timeStr = mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.round(mins / 60)}h ago` : `${Math.round(mins / 1440)}d ago`
  return {
    id: e.id,
    folder: 'inbox',
    starred: false,
    from: e.sender,
    role: `To: ${e.recipient}`,
    time: timeStr,
    minutes: mins + idx,
    category: inferCategory(e),
    read: Boolean(e.is_read),
    match: 97.4,
    subject: e.subject,
    body: e.body_text,
    reason: 'Sanitized by Trap Pack defense & triaged by MAINALYZER LangGraph pipeline.',
  }
}

export function InboxProvider({ children }) {
  const [emails, setEmails] = useState(seed)
  const [systemStatus, setSystemStatus] = useState({
    project: 'MAINALYZER',
    status: 'healthy',
    mock_mode: true,
    kill_switch_active: false,
    pending_approvals_count: 0,
  })
  const [approvals, setApprovals] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [traces, setTraces] = useState([])
  const [digest, setDigest] = useState(null)
  const [calendarEvents, setCalendarEvents] = useState([])
  const [runningAgent, setRunningAgent] = useState(false)
  const [lastRunResult, setLastRunResult] = useState(null)
  const [backendConnected, setBackendConnected] = useState(false)

  const refreshAll = useCallback(async () => {
    try {
      const [status, backendEmails, pendingApprovals, traceList, digestData, events, logs] = await Promise.all([
        api.getSystemStatus(),
        api.getEmails(),
        api.getApprovals(''),
        api.getTraces(),
        api.getDailyDigest(),
        api.getCalendarEvents(),
        api.getAuditLog(30),
      ])
      setSystemStatus(status)
      if (Array.isArray(backendEmails) && backendEmails.length > 0) {
        setEmails(backendEmails.map(formatBackendEmail))
      }
      setApprovals(Array.isArray(pendingApprovals) ? pendingApprovals : [])
      setTraces(Array.isArray(traceList) ? traceList : [])
      setDigest(digestData)
      setCalendarEvents(Array.isArray(events) ? events : [])
      setAuditLogs(Array.isArray(logs) ? logs : [])
      setBackendConnected(true)
    } catch {
      setBackendConnected(false)
    }
  }, [])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  const patch = useCallback((ids, changes) => {
    const set = new Set([].concat(ids))
    setEmails((list) =>
      list.map((e) => (set.has(e.id) ? { ...e, ...(typeof changes === 'function' ? changes(e) : changes) } : e))
    )
  }, [])

  const toggleKillSwitch = useCallback(async () => {
    const next = !systemStatus.kill_switch_active
    const res = await api.toggleKillSwitch(next, next ? 'Emergency operator halt' : 'Operator resumed operations')
    setSystemStatus((s) => ({ ...s, kill_switch_active: res.kill_switch_active }))
    await refreshAll()
    return res
  }, [systemStatus.kill_switch_active, refreshAll])

  const runAutonomousCycle = useCallback(async () => {
    setRunningAgent(true)
    try {
      const res = await api.runAgent()
      setLastRunResult(res)
      await refreshAll()
      return res
    } finally {
      setRunningAgent(false)
    }
  }, [refreshAll])

  const decideApproval = useCallback(
    async (id, decision, notes = '') => {
      const res = await api.decideApproval(id, decision, notes)
      await refreshAll()
      return res
    },
    [refreshAll]
  )

  const value = useMemo(() => {
    const inbox = emails.filter((e) => e.folder === 'inbox')
    const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length
    return {
      emails,
      patch,
      unread: inbox.filter((e) => !e.read).length,
      inboxTotal: inbox.length,
      systemStatus,
      approvals,
      pendingApprovalsCount,
      auditLogs,
      traces,
      digest,
      calendarEvents,
      runningAgent,
      lastRunResult,
      backendConnected,
      refreshAll,
      toggleKillSwitch,
      runAutonomousCycle,
      decideApproval,
    }
  }, [
    emails,
    patch,
    systemStatus,
    approvals,
    auditLogs,
    traces,
    digest,
    calendarEvents,
    runningAgent,
    lastRunResult,
    backendConnected,
    refreshAll,
    toggleKillSwitch,
    runAutonomousCycle,
    decideApproval,
  ])

  return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>
}
