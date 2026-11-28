import { Link } from 'react-router-dom'
import { Card, PageHeader } from '../components/ui.jsx'
import { followUps, meetings } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'

export default function Dashboard() {
  const { emails, unread } = useInbox()
  const inbox = emails.filter((e) => e.folder === 'inbox')
  const tiles = [
    ['Unread emails', unread, '/inbox'],
    ['Urgent threads', inbox.filter((e) => e.category === 'Urgent').length, '/inbox'],
    ['Meeting requests', meetings.length + 1, '/calendar'],
    ['Open follow-ups', followUps.length, '/follow-ups'],
  ]
  return (
    <>
      <PageHeader title="Good evening, Alex" sub="Your AI copilot triaged most of today's messages. Here is where you are needed." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([label, n, to]) => (
          <Link key={label} to={to}><Card className="transition-colors hover:bg-mint"><p className="text-4xl font-semibold">{n}</p><p className="mt-1 text-sm text-ink/60">{label}</p></Card></Link>
        ))}
      </div>
      <Card className="mt-4">
        <h2 className="font-semibold">Needs your attention</h2>
        <ul className="mt-3 divide-y divide-ink/10">
          {inbox.filter((e) => !e.read).slice(0, 3).map((e) => (
            <li key={e.id} className="py-3"><p className="font-medium">{e.subject}</p><p className="text-sm text-ink/60">{e.from} · {e.time}</p></li>
          ))}
          {unread === 0 && <li className="py-3 text-sm text-ink/60">Inbox zero. Nothing needs you right now.</li>}
        </ul>
      </Card>
    </>
  )
}
