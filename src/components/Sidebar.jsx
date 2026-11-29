import { NavLink } from 'react-router-dom'
import { LayoutGrid, Inbox, Bot, CalendarCheck, Library, FileText, Mail, X, Snowflake, ShieldCheck, Activity, MessageSquareQuote, KeyRound } from 'lucide-react'
import { navCounts } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'

const AI_NAV = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/inbox', label: 'Inbox Triage', icon: Inbox, count: navCounts.inbox },
  { to: '/chat', label: 'AI Copilot Q&A', icon: MessageSquareQuote },
  { to: '/replies', label: 'Context-Aware Replies', icon: Bot, count: navCounts.replies },
  { to: '/calendar', label: 'Calendar Intelligence', icon: CalendarCheck, count: navCounts.calendar },
  { to: '/follow-ups', label: 'Follow-Up Manager', icon: Library, count: navCounts.followUps },
  { to: '/digest', label: 'Daily Digest', icon: FileText, dot: true },
]

const SAFETY_NAV = [
  { to: '/approvals', label: 'Safety & Approvals', icon: ShieldCheck },
  { to: '/traces', label: 'Execution Traces', icon: Activity },
  { to: '/settings', label: 'BYOK & Settings', icon: KeyRound },
]

function Item({ to, label, icon: Icon, count, dot, onClick }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] ${isActive ? 'bg-mint font-medium' : 'hover:bg-mint/50'}`
      }
    >
      <Icon size={18} />
      <span className="flex-1">{label}</span>
      {count > 0 && <span className="rounded-full bg-lime px-2 text-xs font-medium text-badge-ink">{count}</span>}
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-olive" />}
    </NavLink>
  )
}

export default function Sidebar({ open, onClose }) {
  const { unread, inboxTotal, pendingApprovalsCount, traces, backendConnected } = useInbox()
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto border-r border-ink/10 bg-side p-4 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="mb-6 flex shrink-0 items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate text-white"><Snowflake size={20} /></span>
          <div className="leading-tight">
            <p className="text-xl font-bold tracking-tight text-ink">MAINALYZER</p>
            <p className="text-[11px] text-ink/70">AUTONOMOUS MAIL AI</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>

        <p className="mb-2 px-3 text-xs font-medium text-ink/70">AI Workspace</p>
        <nav className="space-y-1">
          {AI_NAV.map((n) => (
            <Item key={n.to} {...n} count={n.to === '/inbox' ? unread || undefined : n.count} onClick={onClose} />
          ))}
        </nav>

        <p className="mb-2 mt-6 px-3 text-xs font-medium text-ink/70">Guardrails & Traces</p>
        <nav className="space-y-1">
          {SAFETY_NAV.map((n) => (
            <Item
              key={n.to}
              {...n}
              count={
                n.to === '/approvals'
                  ? pendingApprovalsCount || undefined
                  : n.to === '/traces'
                  ? traces.length || undefined
                  : undefined
              }
              onClick={onClose}
            />
          ))}
        </nav>

        <p className="mb-2 mt-6 px-3 text-xs font-medium text-ink/70">Standard Mail</p>
        <Item to="/mail" label="Inbox" icon={Mail} count={inboxTotal || undefined} onClick={onClose} />

        <div className="mt-6 shrink-0 rounded-xl bg-mint/60 p-3 text-xs">
          <p className="font-medium text-ink">{backendConnected ? 'Backend Connected' : 'Local Mock Mode'}</p>
          <p className="text-ink/75">LangGraph + Safety Engine</p>
        </div>
      </aside>
    </>
  )
}
