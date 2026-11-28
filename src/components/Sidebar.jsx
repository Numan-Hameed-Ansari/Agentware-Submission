import { NavLink } from 'react-router-dom'
import { LayoutGrid, Inbox, Bot, CalendarCheck, Library, FileText, Mail, X, Snowflake } from 'lucide-react'
import { navCounts } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'

const AI_NAV = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/inbox', label: 'Inbox Triage', icon: Inbox, count: navCounts.inbox },
  { to: '/replies', label: 'Context-Aware Replies', icon: Bot, count: navCounts.replies },
  { to: '/calendar', label: 'Calendar Intelligence', icon: CalendarCheck, count: navCounts.calendar },
  { to: '/follow-ups', label: 'Follow-Up Manager', icon: Library, count: navCounts.followUps },
  { to: '/digest', label: 'Daily Digest', icon: FileText, dot: true },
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
      {count && <span className="rounded-full bg-lime px-2 text-xs font-medium">{count}</span>}
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-olive" />}
    </NavLink>
  )
}

export default function Sidebar({ open, onClose }) {
  const { unread, inboxTotal } = useInbox()
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-side p-4 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate text-white"><Snowflake size={20} /></span>
          <div className="leading-tight">
            <p className="text-xl font-bold tracking-tight">MAILALYZER</p>
            <p className="text-[11px] text-ink/60">MAIL AI</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>

        <p className="mb-2 px-3 text-xs font-medium text-ink/60">AI Workspace</p>
        <nav className="space-y-1">{AI_NAV.map((n) => <Item key={n.to} {...n} count={n.to === '/inbox' ? unread || undefined : n.count} onClick={onClose} />)}</nav>

        <p className="mb-2 mt-8 px-3 text-xs font-medium text-ink/60">Standard Mail</p>
        <Item to="/mail" label="Inbox" icon={Mail} count={inboxTotal || undefined} onClick={onClose} />

        <div className="mt-auto rounded-xl bg-mint/60 p-3 text-xs">
          <p className="font-medium">Enterprise Tier</p>
          <p className="text-ink/60">v2.4.0 Engine</p>
        </div>
      </aside>
    </>
  )
}
