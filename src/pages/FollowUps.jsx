import { useState, useCallback } from 'react'
import { AlarmClock, Check, Sparkles, Send, X } from 'lucide-react'
import { followUps as seed } from '../data/data.js'
import { api } from '../services/api.js'
import { useInbox } from '../context/InboxContext.jsx'
import Toast from '../components/Toast.jsx'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/UI.jsx'

const TABS = ['Pending', 'Overdue', 'Snoozed', 'Completed']
const tabOf = (f) => (f.done ? 'Completed' : f.snoozed ? 'Snoozed' : f.status === 'Overdue' ? 'Overdue' : 'Pending')

export default function FollowUps() {
  const { sendEmailMessage } = useInbox()
  const [items, setItems] = useState(seed)
  const [tab, setTab] = useState('Pending')
  const [nudgeId, setNudgeId] = useState(null)
  const [nudgeText, setNudgeText] = useState('')
  const [draftingId, setDraftingId] = useState(null)
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  const patch = (id, p) => setItems((l) => l.map((f) => (f.id === id ? { ...f, ...p } : f)))
  const list = items.filter((f) => (tab === 'Pending' ? ['Pending', 'Overdue'].includes(tabOf(f)) || (f.status === 'Waiting' && tabOf(f) === 'Pending') : tabOf(f) === tab))

  const openNudgeDraft = async (f) => {
    setDraftingId(f.id)
    setNudgeId(f.id)
    const fallbackNudge = `Hi ${f.who},\n\nJust following up on "${f.subject}" (${f.wait}). Could you please share a quick update or signoff when you have a moment?\n\nThanks,\nAlex`
    setNudgeText(fallbackNudge)
    try {
      const res = await api.generateReply({
        source_text: `Follow-up nudge needed for "${f.subject}". Context: ${f.quote}. AI note: ${f.ai}`,
        tone: 'Concise',
        recipient: f.who,
      })
      if (res?.draft) setNudgeText(res.draft)
    } catch {
      // Keep fallback nudge
    } finally {
      setDraftingId(null)
    }
  }

  const sendNudge = async (f) => {
    if (!nudgeText.trim()) return
    await sendEmailMessage({
      to: f.who,
      subject: `Follow-up: ${f.subject}`,
      body: nudgeText.trim(),
      actionType: 'Follow-Up Nudge',
    })
    patch(f.id, { done: true, nudged: true })
    setNudgeId(null)
    setNudgeText('')
    setToast({ msg: `Quick nudge sent to ${f.who} — saved in Inbox → Sent!` })
  }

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

            {nudgeId === f.id && (
              <div className="mt-4 rounded-xl border border-olive/30 bg-canvas p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">
                    {draftingId === f.id ? 'Drafting AI nudge…' : `Quick Nudge to ${f.who}`}
                  </p>
                  <button onClick={() => setNudgeId(null)} aria-label="Cancel nudge" className="text-ink/50 hover:text-ink">
                    <X size={15} />
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={nudgeText}
                  onChange={(e) => setNudgeText(e.target.value)}
                  className="w-full resize-none rounded-lg bg-surface p-3 text-sm outline-none"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setNudgeId(null)}>Cancel</Button>
                  <Button variant="dark" onClick={() => sendNudge(f)} disabled={!nudgeText.trim()}>
                    <Send size={14} /> Send Nudge
                  </Button>
                </div>
              </div>
            )}

            {!f.done && nudgeId !== f.id && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="dark" onClick={() => openNudgeDraft(f)}>Draft quick nudge</Button>
                <Button onClick={() => { patch(f.id, { snoozed: true }); setToast({ msg: `Snoozed "${f.subject}" for 24h.` }) }}>
                  <AlarmClock size={15} />Snooze 24h
                </Button>
                <Button onClick={() => { patch(f.id, { done: true }); setToast({ msg: `Marked "${f.subject}" as done.` }) }}>
                  <Check size={15} />Mark as done
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}
