import { Search, Bell, Menu, User } from 'lucide-react'

export default function Navbar({ onMenu }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-canvas/90 px-4 py-3 backdrop-blur sm:px-6">
      <button className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={22} /></button>
      <label className="flex flex-1 items-center gap-2 rounded-xl bg-card px-3 py-2.5">
        <Search size={16} className="text-ink/60" />
        <input className="w-full bg-transparent text-sm outline-none placeholder:text-ink/50" placeholder="Search emails, scheduling, AI drafts..." />
        <kbd className="hidden rounded bg-canvas px-1.5 text-xs text-ink/50 sm:block">⌘K</kbd>
      </label>
      <span className="hidden items-center gap-2 rounded-full bg-lime px-3 py-1 text-xs font-medium sm:flex">
        <span className="h-1.5 w-1.5 rounded-full bg-olive" />AI Copilot Active
      </span>
      <button aria-label="Notifications" className="relative"><Bell size={19} /><span className="absolute -right-0.5 top-0 h-2 w-2 rounded-full bg-alert" /></button>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-slate text-white"><User size={17} /></span>
    </header>
  )
}
