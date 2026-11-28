import { useState } from 'react'
import { AlarmClock, Check, Sparkles } from 'lucide-react'
import { followUps as seed } from '../data/data.js'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/ui.jsx'

const TABS = ['Pending', 'Overdue', 'Snoozed', 'Completed']
const tabOf = (f) => (f.done ? 'Completed' : f.snoozed ? 'Snoozed' : f.status === 'Overdue' ? 'Overdue' : 'Pending')

export default function FollowUps() {
  const [items, setItems] = useState(seed)
  const [tab, setTab] = useState('Pending')
  const patch = (id, p) => setItems((l) => l.map((f) => (f.id === id ? { ...f, ...p } : f)))
  const list = items.filter((f) => (tab === 'Pending' ? ['Pending', 'Overdue'].includes(tabOf(f)) || f.status === 'Waiting' && tabOf(f) === 'Pending' : tabOf(f) === tab))

  return (
    <>
      <PageHeader title="Follow-Up Radar" sub="Nudge timing based on recipient replies, past response latency and how critical the thread is.">
        <Chip>{items.filter((f) => !f.done).length} open</Chip>
      </PageHeader>
      <Tabs items={TABS} value={tab} onChange={setTab} />
      <div className="mt-4 space-y-4">
        {list.length === 0 && <Card>Nothing here. You're caught up.</Card>}
        {list.map((f) => (
          <Card key={f.id}>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="flex-1 text-lg font-semibold">{f.subject}</h2>
              <Chip tone={f.impact === 'High' ? 'red' : 'lime'}>{f.impact} impact</Chip>
            </div>
            <p className="text-sm text-ink/60">{f.who} · {f.role} · {f.wait}</p>
            <p className="mt-3 rounded-xl bg-canvas p-3 text-sm italic">"{f.quote}"</p>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-mint p-3 text-sm"><Sparkles size={15} className="mt-0.5 shrink-0" />{f.ai}</p>
            {!f.done && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="dark">Draft quick nudge</Button>
                <Button onClick={() => patch(f.id, { snoozed: true })}><AlarmClock size={15} />Snooze 24h</Button>
                <Button onClick={() => patch(f.id, { done: true })}><Check size={15} />Mark as done</Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </>
  )
}
