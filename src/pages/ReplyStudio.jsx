import { useState } from 'react'
import { Copy, Check, RefreshCw, Scissors, Send } from 'lucide-react'
import { drafts } from '../data/data.js'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/UI.jsx'

export default function ReplyStudio() {
  const tones = Object.keys(drafts)
  const [tone, setTone] = useState(tones[0])
  const [text, setText] = useState(drafts[tone])
  const [copied, setCopied] = useState(false)

  const pickTone = (t) => { setTone(t); setText(drafts[t]) }
  const shorten = () => setText(text.split('\n\n').filter((_, i, a) => i === 0 || i === 1 || i === a.length - 1).join('\n\n'))
  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  const words = text.trim().split(/\s+/).length

  return (
    <>
      <PageHeader title="Context-Aware Replies" sub="Drafts grounded in the thread, the sender's habits and your sprint calendar." />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Card className="bg-mint">
            <p className="text-xs font-medium text-ink/60">AI context extraction</p>
            <p className="mt-2 text-lg font-medium">Sarah reviewed the design system tokens and asks whether engineering will ship the Ice-Glass theme before Thursday's sprint freeze.</p>
            <p className="mt-3 text-sm text-ink/70">Sprint freeze: Thu, 6:00 PM EST</p>
          </Card>
          <Card>
            <p className="font-semibold">Collaborator context</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Preferred length</dt><dd>Under 50 words</dd></div>
              <div className="flex justify-between"><dt>Decision turnaround</dt><dd>Same day (~1.8h)</dd></div>
              <div className="flex justify-between"><dt>Bullet confirmations</dt><dd>88% preference</dd></div>
            </dl>
          </Card>
        </div>
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Tabs items={tones} value={tone} onChange={pickTone} />
            <Chip tone="mint">{words} words</Chip>
          </div>
          <label className="mt-4 block text-sm text-ink/60" htmlFor="draft">To: Sarah Lin</label>
          <textarea id="draft" value={text} onChange={(e) => setText(e.target.value)} rows={11}
            className="mt-1 w-full resize-none rounded-xl bg-canvas p-4 leading-relaxed outline-none" />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => pickTone(tone)}><RefreshCw size={15} />Regenerate</Button>
            <Button onClick={shorten}><Scissors size={15} />Make shorter</Button>
            <Button onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</Button>
            <Button variant="dark" className="ml-auto"><Send size={15} />Review & send</Button>
          </div>
        </Card>
      </div>
    </>
  )
}
