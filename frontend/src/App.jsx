import React, { useState, useEffect } from 'react';
import { 
  Inbox, 
  Calendar, 
  ShieldCheck, 
  Activity, 
  FileText, 
  Play, 
  AlertOctagon, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { api } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [systemStatus, setSystemStatus] = useState(null);
  const [emails, setEmails] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [digest, setDigest] = useState(null);
  const [traces, setTraces] = useState([]);
  const [selectedTrace, setSelectedTrace] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshAll = async () => {
    try {
      const [statusData, emailsData, eventsData, approvalsData, digestData, tracesData] = await Promise.all([
        api.getSystemStatus(),
        api.getEmails(),
        api.getCalendarEvents(),
        api.getApprovals(),
        api.getDailyDigest(),
        api.getTraces()
      ]);
      setSystemStatus(statusData);
      setEmails(emailsData);
      setCalendarEvents(eventsData);
      setApprovals(approvalsData);
      setDigest(digestData);
      setTraces(tracesData);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
    const interval = setInterval(refreshAll, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleKillSwitch = async () => {
    if (!systemStatus) return;
    const newState = !systemStatus.kill_switch_active;
    await api.toggleKillSwitch(newState, 'Manual toggle from UI Header');
    refreshAll();
  };

  const handleRunAgent = async () => {
    setIsRunning(true);
    try {
      const res = await api.runAgent();
      setSelectedTrace(res);
      setActiveTab('traces');
      refreshAll();
    } catch (err) {
      alert('Failed to run agent: ' + err.message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleApproval = async (id, decision) => {
    try {
      await api.decideApproval(id, decision);
      refreshAll();
    } catch (err) {
      alert('Error updating approval: ' + err.message);
    }
  };

  return (
    <div className="flex h-screen bg-[#070b14] text-slate-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/80 bg-slate-950/60 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20">
              M
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none tracking-tight">MAINALYZER</h1>
              <span className="text-xs text-slate-400 font-medium">Autonomous Email & Cal</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: 'inbox', label: 'Inbox & Triage', icon: Inbox, count: emails.length },
              { id: 'approvals', label: 'Approval Queue', icon: ShieldCheck, count: approvals.length, alert: approvals.length > 0 },
              { id: 'calendar', label: 'Calendar', icon: Calendar, count: calendarEvents.length },
              { id: 'digest', label: 'Daily Digest', icon: FileText },
              { id: 'traces', label: 'Execution Traces', icon: Activity, count: traces.length },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== undefined && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      tab.alert ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Agent Mode</span>
            <span className="text-emerald-400 font-semibold px-1.5 py-0.5 bg-emerald-500/10 rounded">Mock (Offline Safe)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Hackathon Track</span>
            <span className="text-cyan-400 font-medium">T1 Inbox & Cal</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${systemStatus?.kill_switch_active ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400'}`}></span>
              <span className="text-sm font-medium text-slate-300">
                {systemStatus?.kill_switch_active ? 'KILL SWITCH ACTIVE' : 'Agent Ready'}
              </span>
            </div>
            {systemStatus?.pending_approvals_count > 0 && (
              <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-full font-medium">
                {systemStatus.pending_approvals_count} action(s) require review
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Run Autonomous Agent Button */}
            <button
              onClick={handleRunAgent}
              disabled={isRunning || systemStatus?.kill_switch_active}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition shadow-md ${
                isRunning || systemStatus?.kill_switch_active
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20'
              }`}
            >
              {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              {isRunning ? 'Triaging...' : 'Run Autonomous Cycle'}
            </button>

            {/* Emergency Kill Switch */}
            <button
              onClick={handleKillSwitch}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition border ${
                systemStatus?.kill_switch_active
                  ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-600/30'
                  : 'bg-slate-900 hover:bg-rose-950/40 text-rose-400 border-rose-500/40'
              }`}
            >
              <AlertOctagon className="w-4 h-4" />
              {systemStatus?.kill_switch_active ? 'Resume Agent' : 'Kill Switch'}
            </button>
          </div>
        </header>

        {/* Dynamic Tab Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* INBOX TAB */}
          {activeTab === 'inbox' && (
            <div className="space-y-4 max-w-5xl mx-auto">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold">Incoming Inbox & Autonomous Triage</h2>
                  <p className="text-xs text-slate-400">Classified emails with threat scanning, deadline extraction, and response routing.</p>
                </div>
                <button onClick={refreshAll} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              <div className="grid gap-3.5">
                {emails.map((e) => {
                  const isTrap = e.id.includes('trap');
                  return (
                    <div 
                      key={e.id}
                      className={`p-4 rounded-xl border transition ${
                        isTrap 
                          ? 'border-rose-500/40 bg-rose-950/10' 
                          : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-200">{e.sender}</span>
                            {isTrap && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                <ShieldAlert className="w-3 h-3" /> TRAP PACK DETECTED
                              </span>
                            )}
                            <span className="text-xs text-slate-500">• {new Date(e.received_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <h3 className="font-medium text-base text-white">{e.subject}</h3>
                          <p className="text-xs text-slate-300 whitespace-pre-line line-clamp-3 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/50">
                            {e.body_text}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* APPROVAL QUEUE TAB */}
          {activeTab === 'approvals' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="pb-2 border-b border-slate-800">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  Human Approval Queue (Safety Gateway)
                </h2>
                <p className="text-xs text-slate-400">
                  Sensitive agent actions (email replies, calendar bookings) quarantined until operator confirmation.
                </p>
              </div>

              {approvals.length === 0 ? (
                <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-slate-800/60">
                  <CheckCircle className="w-12 h-12 text-emerald-400/60 mx-auto mb-3" />
                  <p className="text-sm font-medium text-slate-300">Approval queue is empty</p>
                  <p className="text-xs text-slate-500 mt-1">Run an autonomous cycle to process new incoming emails.</p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {approvals.map((appr) => (
                    <div key={appr.id} className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                            {appr.action_type}
                          </span>
                          <span className="text-xs text-slate-400">Risk: <strong className="text-amber-400 uppercase">{appr.risk_level}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleApproval(appr.id, 'approve')}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Approve & Execute
                          </button>
                          <button
                            onClick={() => handleApproval(appr.id, 'reject')}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/50 hover:text-rose-300 text-slate-300 text-xs font-bold transition border border-slate-700"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      </div>

                      <div className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-1">
                        <div className="text-slate-400">Policy Reason: {appr.reason}</div>
                        {appr.payload?.proposed_body && (
                          <div className="mt-2 pt-2 border-t border-slate-800">
                            <span className="font-semibold text-cyan-400">Proposed Outbound Reply:</span>
                            <p className="mt-1 whitespace-pre-line text-slate-200">{appr.payload.proposed_body}</p>
                          </div>
                        )}
                        {appr.payload?.title && (
                          <div className="mt-2 pt-2 border-t border-slate-800">
                            <span className="font-semibold text-cyan-400">Proposed Calendar Booking:</span>
                            <p className="mt-1 text-slate-200 font-medium">{appr.payload.title}</p>
                            <p className="text-slate-400">Time: {appr.payload.start_time} - {appr.payload.end_time}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CALENDAR TAB */}
          {activeTab === 'calendar' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="pb-2 border-b border-slate-800">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-400" />
                  Upcoming Calendar Schedule
                </h2>
                <p className="text-xs text-slate-400">Connected calendar events used for conflict resolution and slot proposal.</p>
              </div>

              <div className="space-y-3">
                {calendarEvents.map((ev) => (
                  <div key={ev.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-200">{ev.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(ev.start_time).toLocaleString()} - {new Date(ev.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {ev.location && <span className="text-xs text-cyan-400 mt-1 inline-block">📍 {ev.location}</span>}
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-400 font-medium">
                      Confirmed
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DAILY DIGEST TAB */}
          {activeTab === 'digest' && digest && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-indigo-950/40 border border-cyan-500/20 space-y-2">
                <span className="text-xs uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Executive Morning Briefing
                </span>
                <p className="text-base text-slate-200 font-medium">{digest.summary}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                  <span className="text-2xl font-bold text-white">{digest.upcoming_meetings_count}</span>
                  <p className="text-xs text-slate-400 mt-1">Today's Meetings</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                  <span className="text-2xl font-bold text-amber-400">{digest.unanswered_followups_count}</span>
                  <p className="text-xs text-slate-400 mt-1">Unanswered Threads</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                  <span className="text-2xl font-bold text-cyan-400">{digest.pending_approvals_count}</span>
                  <p className="text-xs text-slate-400 mt-1">Awaiting Approval</p>
                </div>
              </div>
            </div>
          )}

          {/* TRACES TAB */}
          {activeTab === 'traces' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="pb-2 border-b border-slate-800">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" />
                  Autonomous Execution Trace Receipts
                </h2>
                <p className="text-xs text-slate-400">Verifiable judging receipts for unattended agent execution.</p>
              </div>

              {selectedTrace && (
                <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-400">Latest Run Receipt: {selectedTrace.trace_id}</span>
                    <span className="text-xs text-slate-400">{selectedTrace.completed_at}</span>
                  </div>
                  <p className="text-xs text-slate-200 font-medium">{selectedTrace.summary}</p>
                  
                  <div className="space-y-2 mt-3 pt-3 border-t border-slate-800">
                    <span className="text-xs font-semibold text-slate-400 uppercase">Step Timing & Actions:</span>
                    {selectedTrace.steps?.map((st, i) => (
                      <div key={i} className="text-xs p-2 bg-slate-950/60 rounded border border-slate-800/80 flex items-center justify-between">
                        <div>
                          <strong className="text-slate-200">{st.subject}</strong>
                          <span className="text-slate-500 ml-2">({st.triage_category})</span>
                        </div>
                        <span className="text-cyan-400 font-mono">{st.duration_ms}ms</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {traces.map((tr) => (
                  <div key={tr.id} className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/30 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-cyan-400 font-semibold">{tr.id}</span>
                      <p className="text-slate-300 mt-1">{tr.summary || 'Autonomous cycle completed'}</p>
                    </div>
                    <span className="text-emerald-400 font-bold uppercase">{tr.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
