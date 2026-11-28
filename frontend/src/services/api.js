const API_BASE = '/api/v1';

export const api = {
  async getSystemStatus() {
    const res = await fetch(`${API_BASE}/system/status`);
    return res.json();
  },

  async toggleKillSwitch(active, reason = 'Operator UI Toggle') {
    const res = await fetch(`${API_BASE}/system/kill-switch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active, reason })
    });
    return res.json();
  },

  async getEmails() {
    const res = await fetch(`${API_BASE}/inbox/emails`);
    return res.json();
  },

  async getCalendarEvents() {
    const res = await fetch(`${API_BASE}/calendar/events`);
    return res.json();
  },

  async getApprovals(status = 'pending') {
    const res = await fetch(`${API_BASE}/approvals?status=${status}`);
    return res.json();
  },

  async decideApproval(id, decision, decisionNotes = '') {
    const res = await fetch(`${API_BASE}/approvals/${id}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, decision_notes: decisionNotes })
    });
    return res.json();
  },

  async getDailyDigest() {
    const res = await fetch(`${API_BASE}/digest/today`);
    return res.json();
  },

  async runAgent() {
    const res = await fetch(`${API_BASE}/agent/run`, { method: 'POST' });
    return res.json();
  },

  async getTraces() {
    const res = await fetch(`${API_BASE}/agent/traces`);
    return res.json();
  },

  async getTraceDetail(traceId) {
    const res = await fetch(`${API_BASE}/agent/traces/${traceId}`);
    return res.json();
  }
};
