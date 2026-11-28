import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Snowflake, Inbox, Bot, CalendarCheck, MessagesSquare, FileText, LayoutDashboard, Search, Bell, Menu, PanelLeft } from 'lucide-react'
import { Badge } from './UI'

const nav = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/inbox', label: 'Inbox Triage', icon: Inbox, n: 18 },
  { to: '/replies', label: 'Context-Aware Replies', icon: Bot, n: 12 },
  { to: '/calendar', label: 'Calendar Intelligence', icon: CalendarCheck, n: 3 },
  { to: '/followups', label: 'Follow-Up Manager', icon: MessagesSquare, n: 7 },
  { to: '/digest', label: 'Daily Digest', icon: FileText }
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-pane/70 p-4 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'w-[76px]' : 'w-64'}`}>
        <div className="mb-8 flex items-center gap-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-steel text-white"><Snowflake size={20} /></div>
          {!collapsed && <div className="flex-1 leading-none"><b className="text-xl tracking-tight">MAILALYZER</b><div className="text-[10px] text-ink/60">MAIL AI</div></div>}
          <button className="hidden lg:block" onClick={() => setCollapsed(c => !c)} aria-label="Collapse sidebar"><PanelLeft size={16} /></button>
        </div>
        <nav className="flex flex-col gap-1">
          {nav.map(({ to, label, icon: I, n }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-lime/50 font-semibold' : 'hover:bg-white/50'}`}>
              <I size={18} />
              {!collapsed && <><span className="flex-1">{label}</span>{n && <Badge tone="lime">{n}</Badge>}</>}
            </NavLink>
          ))}
        </nav>
        {!collapsed && <div className="mt-auto rounded-xl bg-white/50 p-3 text-xs"><b>Enterprise Tier</b><div className="text-ink/60">v2.4.0 Engine</div></div>}
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-20 flex items-center gap-3 bg-mint/90 px-4 py-3 backdrop-blur md:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <label className="flex flex-1 items-center gap-2 rounded-xl bg-pane/70 px-4 py-2.5 text-sm md:max-w-xl">
            <Search size={16} /><input className="w-full bg-transparent outline-none placeholder:text-ink/50" placeholder="Search emails, scheduling, AI drafts…" />
          </label>
          <span className="hidden sm:block"><Badge>● AI Copilot Active</Badge></span>
          <Bell size={18} />
        </div>
        <main className="px-4 pb-16 pt-4 md:px-8"><Outlet /></main>
      </div>
    </div>
  )
}
