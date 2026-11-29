const API_BASE = '/api/v1'

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `Request failed (${res.status})`)
  }
  return res.json()
}

export const api = {
  getSystemStatus: () => request('/system/status'),

  toggleKillSwitch: (active, reason = 'Operator UI Toggle') =>
    request('/system/kill-switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active, reason }),
    }),

  getEmails: () => request('/inbox/emails'),
  sendEmail: (payload) =>
    request('/inbox/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getCalendarEvents: () => request('/calendar/events'),
  createCalendarEvent: (payload) =>
    request('/calendar/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getApprovals: (status = 'pending') =>
    request(status ? `/approvals?status=${encodeURIComponent(status)}` : '/approvals'),

  decideApproval: (id, decision, decisionNotes = '') =>
    request(`/approvals/${id}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, decision_notes: decisionNotes }),
    }),

  getAuditLog: (limit = 50) => request(`/approvals/audit-log?limit=${limit}`),
  getDailyDigest: () => request('/digest/today'),
  runAgent: () => request('/agent/run', { method: 'POST' }),
  getTraces: () => request('/agent/traces'),
  getTraceDetail: (traceId) => request(`/agent/traces/${traceId}`),
  askChat: (message, history = []) =>
    request('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    }),
  generateReply: (payload) =>
    request('/chat/generate-reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getKeys: () => request('/settings/keys'),
  updateKeys: (keys) =>
    request('/settings/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(keys),
    }),
}
