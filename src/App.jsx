import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import Navbar from './components/Navbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Inbox from './pages/Inbox.jsx'
import ReplyStudio from './pages/ReplyStudio.jsx'
import Calendar from './pages/Calendar.jsx'
import FollowUps from './pages/FollowUps.jsx'
import DailyDigest from './pages/DailyDigest.jsx'
import Approvals from './pages/Approvals.jsx'
import Traces from './pages/Traces.jsx'
import AssistantChat from './pages/AssistantChat.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  const [navOpen, setNavOpen] = useState(false)
  return (
    <div className="min-h-screen lg:flex">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="min-w-0 flex-1">
        <Navbar onMenu={() => setNavOpen(true)} />
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 overflow-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/mail" element={<Inbox standard />} />
            <Route path="/replies" element={<ReplyStudio />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/follow-ups" element={<FollowUps />} />
            <Route path="/digest" element={<DailyDigest />} />
            <Route path="/chat" element={<AssistantChat />} />
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/traces" element={<Traces />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
