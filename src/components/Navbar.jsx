import { Search, Bell, Menu, Play, ShieldAlert, ShieldCheck, Sun, Moon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useInbox } from '../context/InboxContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Navbar({ onMenu }) {
  const { systemStatus, runningAgent, runAutonomousCycle, toggleKillSwitch, pendingApprovalsCount } = useInbox()
  const { dark, toggle: toggleTheme } = useTheme()
  const navigate = useNavigate()
  const killed = systemStatus?.kill_switch_active

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 bg-canvas/90 px-4 py-3 backdrop-blur sm:gap-3 sm:px-6">
      <button className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={22} /></button>
      <label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-xl bg-card px-3 py-2">
        <Search size={16} className="text-ink/60" />
        <input className="w-full bg-transparent text-sm outline-none placeholder:text-ink/50" placeholder="Search emails, scheduling, AI drafts..." />
      </label>

      <button
        onClick={runAutonomousCycle}
        disabled={runningAgent || killed}
        className="inline-flex items-center gap-1.5 rounded-full bg-slate px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        <Play size={13} />
        {runningAgent ? 'Running...' : 'Run Autonomous Cycle'}
      </button>

      <button
        onClick={toggleKillSwitch}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
          killed ? 'bg-alert text-white' : 'bg-lime text-ink hover:bg-red-100 hover:text-alert'
        }`}
        title="Toggle Emergency Safety Kill Switch"
      >
        {killed ? <ShieldAlert size={13} /> : <ShieldCheck size={13} />}
        {killed ? 'KILL SWITCH ACTIVE' : 'AI Copilot Active'}
      </button>

      <button
        onClick={toggleTheme}
        aria-label="Toggle Dark Mode"
        className="grid h-8 w-8 place-items-center rounded-full bg-card text-ink transition-colors hover:bg-mint"
        title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {dark ? <Sun size={17} className="text-lime" /> : <Moon size={17} className="text-olive" />}
      </button>

      <button aria-label="Pending Approvals" onClick={() => navigate('/approvals')} className="relative p-1">
        <Bell size={19} />
        {pendingApprovalsCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-alert text-[10px] font-bold text-white">
            {pendingApprovalsCount}
          </span>
        )}
      </button>
    </header>
  )
}
