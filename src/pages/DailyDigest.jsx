import { useState } from 'react'
import { Check, ShieldCheck } from 'lucide-react'
import { digest } from '../data/data.js'
import { Button, Card, Chip, PageHeader } from '../components/ui.jsx'

export default function DailyDigest() {
  const [done, setDone] = useState([])
  const [focus, setFocus] = useState(true)
  const toggle = (d) => setDone((l) => (l.includes(d) ? l.filter((x) => x !== d) : [...l, d]))

  return (
    <>
      <PageHeader title="Executive Briefing" sub="Automated evening summary of what moved today and what still needs you." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {digest.stats.map(([n, label]) => (
          <Card key={label}><p className="text-3xl font-semibold">{n}</p><p className="text-sm text-ink/60">{label}</p></Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="font-semibold">Today's highlights</h2>
          <ul className="mt-3 space-y-3">
            {digest.highlights.map(([t, d]) => (
              <li key={t} className="rounded-xl bg-canvas p-4"><p className="font-medium">{t}</p><p className="text-sm text-ink/70">{d}</p></li>
            ))}
          </ul>
        </Card>
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between"><h2 className="font-semibold">Pending directives</h2><Chip tone="plum">{digest.directives.length - done.length} remain</Chip></div>
            <ul className="mt-3 space-y-2">
              {digest.directives.map((d) => (
                <li key={d}>
                  <button onClick={() => toggle(d)} className="flex w-full items-center gap-3 rounded-xl bg-canvas p-3 text-left text-sm">
                    <span className={`grid h-5 w-5 place-items-center rounded-full border ${done.includes(d) ? 'border-olive bg-olive text-white' : 'border-ink/30'}`}>{done.includes(d) && <Check size={12} />}</span>
                    <span className={done.includes(d) ? 'line-through opacity-50' : ''}>{d}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={17} />Tomorrow's focus block</h2>
              <Button variant={focus ? 'dark' : 'ghost'} onClick={() => setFocus(!focus)}>{focus ? 'On' : 'Off'}</Button></div>
            <p className="mt-2 text-sm text-ink/70">Protect 9:30 – 11:30 AM. Low-priority invites are declined and non-urgent pings silenced.</p>
          </Card>
        </div>
      </div>
    </>
  )
}
