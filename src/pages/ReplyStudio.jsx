import { useState, useCallback } from 'react'
import { Copy, Check, RefreshCw, Scissors, Send, Sparkles, Edit3 } from 'lucide-react'
import { drafts } from '../data/data.js'
import { api } from '../services/api.js'
import { useInbox } from '../context/InboxContext.jsx'
import Toast from '../components/Toast.jsx'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/UI.jsx'

export default function ReplyStudio() {
  const { sendEmailMessage } = useInbox()
  const tones = Object.keys(drafts)
  const [tone, setTone] = useState(tones[0])
  const [text, setText] = useState(drafts[tone])
  const [copied, setCopied] = useState(false)

  // Custom context input mode
  const [useCustom, setUseCustom] = useState(false)
  const [customRecipient, setCustomRecipient] = useState('Sarah Lin')
  const [customSource, setCustomSource] = useState('')
  const [generating, setGenerating] = useState(false)
  const [sending, setSending] = useState(false)
  const [sentDone, setSentDone] = useState(false)
  const [modelTag, setModelTag] = useState(null)
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  const generateFromSource = async (selectedTone = tone, source = customSource, recipient = customRecipient) => {
    if (!source.trim()) return
    setGenerating(true)
    setSentDone(false)
    try {
      const res = await api.generateReply({
        source_text: source.trim(),
        tone: selectedTone,
        recipient: recipient.trim() || 'there',
      })
      setText(res.draft)
      setModelTag(res.model_used)
    } catch {
      setToast({ msg: 'Could not reach backend; kept current draft.' })
    } finally {
      setGenerating(false)
    }
  }

  const pickTone = (t) => {
    setTone(t)
    setSentDone(false)
    if (useCustom && customSource.trim()) {
      generateFromSource(t, customSource, customRecipient)
    } else {
      setText(drafts[t])
      setModelTag(null)
    }
  }

  const shorten = () => {
    const parts = text.split('\n\n')
    if (parts.length > 2) {
      setText(parts.filter((_, i, a) => i === 0 || i === 1 || i === a.length - 1).join('\n\n'))
    } else {
      setText(text.split('. ').slice(0, 2).join('. ') + '.')
    }
  }

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleReviewAndSend = async () => {
    if (!text.trim() || sending) return
    setSending(true)
    const to = (useCustom ? customRecipient.trim() : 'Sarah Lin') || 'Sarah Lin'
    const subject = useCustom && customSource.trim()
      ? `Re: ${customSource.trim().slice(0, 48)}${customSource.trim().length > 48 ? '...' : ''}`
      : 'Re: Q3 Product Roadmap Alignment & Design Tokens'

    try {
      await sendEmailMessage({
        to,
        subject,
        body: text.trim(),
        actionType: 'Smart Reply',
      })
      setSentDone(true)
      setToast({ msg: `Reply sent to ${to} — saved in Inbox → Sent!` })
    } finally {
      setSending(false)
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <>
      <PageHeader title="Context-Aware Replies" sub="Drafts grounded in the thread, the sender's habits and your sprint calendar — or paste your own message to generate a reply." />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Card className="bg-mint">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink/70">
                {useCustom ? 'Your custom message / context' : 'AI context extraction'}
              </p>
              <button
                type="button"
                onClick={() => setUseCustom((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:bg-lime"
              >
                <Edit3 size={12} /> {useCustom ? 'Use sample thread' : 'Enter your own text'}
              </button>
            </div>

            {!useCustom ? (
              <>
                <p className="mt-2 text-lg font-medium">Sarah reviewed the design system tokens and asks whether engineering will ship the Ice-Glass theme before Thursday's sprint freeze.</p>
                <p className="mt-3 text-sm text-ink/70">Sprint freeze: Thu, 6:00 PM EST</p>
              </>
            ) : (
              <div className="mt-3 space-y-2">
                <input
                  type="text"
                  value={customRecipient}
                  onChange={(e) => setCustomRecipient(e.target.value)}
                  placeholder="Recipient name or email (e.g., Sarah Lin)"
                  className="w-full rounded-xl bg-canvas px-3 py-2 text-sm text-ink outline-none"
                />
                <textarea
                  rows={4}
                  value={customSource}
                  onChange={(e) => setCustomSource(e.target.value)}
                  placeholder="Paste an email you received or describe what you want to reply to..."
                  className="w-full resize-none rounded-xl bg-canvas p-3 text-sm text-ink outline-none"
                />
                <Button
                  variant="dark"
                  onClick={() => generateFromSource()}
                  disabled={!customSource.trim() || generating}
                >
                  <Sparkles size={14} /> {generating ? 'Generating…' : 'Generate AI Reply'}
                </Button>
              </div>
            )}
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
            <div className="flex items-center gap-2">
              {modelTag && <Chip tone="lime">{modelTag}</Chip>}
              <Chip tone="mint">{words} words</Chip>
            </div>
          </div>
          <label className="mt-4 block text-sm text-ink/60" htmlFor="draft">
            To: {useCustom ? (customRecipient || 'Recipient') : 'Sarah Lin'}
          </label>
          <textarea
            id="draft"
            value={text}
            onChange={(e) => { setText(e.target.value); setSentDone(false) }}
            rows={11}
            className="mt-1 w-full resize-none rounded-xl bg-canvas p-4 leading-relaxed outline-none"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => pickTone(tone)} disabled={generating}>
              <RefreshCw size={15} className={generating ? 'animate-spin' : ''} /> Regenerate
            </Button>
            <Button onClick={shorten}><Scissors size={15} />Make shorter</Button>
            <Button onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</Button>
            <Button variant="dark" className="ml-auto" onClick={handleReviewAndSend} disabled={!text.trim() || sending}>
              {sentDone ? <Check size={15} /> : <Send size={15} />}
              {sending ? 'Sending…' : sentDone ? 'Sent to Inbox → Sent' : 'Review & send'}
            </Button>
          </div>
        </Card>
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}
