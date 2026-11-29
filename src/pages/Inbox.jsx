import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Archive, Trash2, MailOpen, Mail, Sparkles, AlarmClock, ArrowLeft, Send, RotateCcw, Star, Plus, RefreshCw, CheckCircle2, X } from 'lucide-react'
import { categories } from '../data/data.js'
import { useInbox } from '../context/InboxContext.jsx'
import EmailItem from '../components/EmailItem.jsx'
import Toast from '../components/Toast.jsx'
import { Button, Card, Chip, PageHeader, Tabs } from '../components/UI.jsx'

const FOLDERS = { Inbox: 'inbox', Sent: 'sent', Snoozed: 'snoozed', Archive: 'archive', Trash: 'trash' }
const VERBS = { inbox: 'Restored', sent: 'Sent', snoozed: 'Snoozed', archive: 'Archived', trash: 'Deleted' }
const RANK = { Urgent: 0, Finance: 1, 'Work / Projects': 2, Newsletters: 3, Spam: 4 }
const SORTS = {
  Newest: (a, b) => a.minutes - b.minutes,
  'Unread first': (a, b) => a.read - b.read || a.minutes - b.minutes,
  Priority: (a, b) => RANK[a.category] - RANK[b.category] || a.minutes - b.minutes,
}

// `standard` = plain mailbox view: no AI categories, reasoning or one-click AI actions.
export default function Inbox({ standard = false }) {
  const { emails, patch, unread, sendEmailMessage, refreshAll } = useInbox()
  const navigate = useNavigate()
  const replyRef = useRef(null)

  const [folder, setFolder] = useState('Inbox')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Newest')
  const [starredOnly, setStarredOnly] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [reading, setReading] = useState(false) // mobile: reading panel overlay
  const [checked, setChecked] = useState([])
  const [reply, setReply] = useState('')
  const [toast, setToast] = useState(null)
  const [composing, setComposing] = useState(false)
  const [composeTo, setComposeTo] = useState('')
  const [composeSubject, setComposeSubject] = useState('')
  const [composeBody, setComposeBody] = useState('')
  const [syncing, setSyncing] = useState(false)
  const closeToast = useCallback(() => setToast(null), [])

  const list = useMemo(() => emails
    .filter((e) => e.folder === FOLDERS[folder]
      && (category === 'All' || e.category === category)
      && (!starredOnly || e.starred)
      && `${e.from} ${e.subject} ${e.body}`.toLowerCase().includes(query.toLowerCase()))
    .sort(SORTS[sort]), [emails, folder, category, starredOnly, query, sort])

  const selected = list.find((e) => e.id === selectedId) ?? list[0] ?? null
  const bulkIds = checked.filter((id) => list.some((e) => e.id === id))
  const allChecked = list.length > 0 && bulkIds.length === list.length

  useEffect(() => setReply(''), [selected?.id])

  const notify = (msg, undo) => setToast({ msg, undo })

  const open = (id) => { setSelectedId(id); setReading(true); patch(id, { read: true }) }
  const toggleCheck = (id) => setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  const changeFolder = (f) => { setFolder(f); setChecked([]); setReading(false) }

  // Move emails to a folder, jump to the next email, and offer Undo.
  const move = (ids, to, msg = `${VERBS[to]} ${ids.length} email${ids.length > 1 ? 's' : ''}`) => {
    const prev = emails.filter((e) => ids.includes(e.id)).map((e) => [e.id, e.folder])
    if (selected && ids.includes(selected.id)) {
      const i = list.findIndex((e) => e.id === selected.id)
      setSelectedId((list[i + 1] ?? list[i - 1])?.id ?? null)
      setReading(false)
    }
    patch(ids, { folder: to })
    setChecked([])
    notify(msg, () => prev.forEach(([id, f]) => patch(id, { folder: f })))
  }

  const sendReply = async () => {
    if (!selected || !reply.trim()) return
    await sendEmailMessage({
      to: selected.from,
      subject: selected.subject.startsWith('Re:') ? selected.subject : `Re: ${selected.subject}`,
      body: reply.trim(),
      replyToId: selected.id,
      actionType: 'Reply',
    })
    notify(`Reply sent to ${selected.from} — saved in thread & Sent folder`)
    setReply('')
  }

  const handleComposeSend = async (e) => {
    e.preventDefault()
    if (!composeTo.trim() || !composeSubject.trim() || !composeBody.trim()) return
    await sendEmailMessage({
      to: composeTo.trim(),
      subject: composeSubject.trim(),
      body: composeBody.trim(),
      actionType: 'New Email',
    })
    setComposing(false)
    setComposeTo('')
    setComposeSubject('')
    setComposeBody('')
    setFolder('Sent')
    notify(`Email sent to ${composeTo.trim()}!`)
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      await refreshAll()
      notify('Inbox synced with latest emails.')
    } finally {
      setSyncing(false)
    }
  }

  // Keyboard shortcuts: j/k move, e archive, # delete, u toggle read.
  useEffect(() => {
    const onKey = (ev) => {
      if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.metaKey || ev.ctrlKey) return
      const i = selected ? list.findIndex((e) => e.id === selected.id) : -1
      if (ev.key === 'j' && list[i + 1]) open(list[i + 1].id)
      else if (ev.key === 'k' && list[i - 1]) open(list[i - 1].id)
      else if (ev.key === 'e' && selected) move([selected.id], 'archive')
      else if (ev.key === '#' && selected) move([selected.id], 'trash')
      else if (ev.key === 'u' && selected) patch(selected.id, { read: !selected.read })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // One-click AI actions, chosen by the email's category.
  const aiActions = !selected ? [] : {
    Urgent: [{ label: 'Approve failover', variant: 'danger', run: () => move([selected.id], 'archive', 'Failover approved. Traffic is moving to node pool B.') }],
    'Work / Projects': [
      { label: 'Draft smart reply', variant: 'dark', run: () => navigate('/replies') },
      { label: 'Send to calendar', variant: 'soft', run: () => navigate('/calendar') },
    ],
    Finance: [{
      label: 'Forward to accounting',
      variant: 'dark',
      run: async () => {
        await sendEmailMessage({
          to: 'accounting@yourcompany.com',
          subject: `Fwd: ${selected.subject}`,
          body: `Forwarded for accounting review:\n\nFrom: ${selected.from}\nSubject: ${selected.subject}\n\n${selected.body}`,
          replyToId: selected.id,
          actionType: 'Forwarded',
        })
        notify('Forwarded to accounting@yourcompany.com — visible in thread & Sent folder')
      },
    }],
    Newsletters: [{ label: 'Unsubscribe', variant: 'soft', run: () => move([selected.id], 'archive', `Unsubscribed from ${selected.from}`) }],
    Spam: [{ label: 'Block sender & purge', variant: 'danger', run: () => move([selected.id], 'trash', `Blocked ${selected.from}`) }],
  }[selected.category] ?? []

  const inFolder = folder === 'Inbox' || folder === 'Snoozed'

  return (
    <>
      <PageHeader title={standard ? 'Inbox' : 'Inbox Triage'} sub={standard ? 'All your mail in one place. Click an email to read it or compose a new message.' : 'Emails sorted by sender intent, subject and body context. Click an email to read it, or use j / k to move and e to archive.'}>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={handleSync} disabled={syncing}>
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} /> {syncing ? 'Syncing…' : 'Sync'}
          </Button>
          <Button variant="dark" onClick={() => setComposing((c) => !c)}>
            <Plus size={15} /> Compose
          </Button>
          <Chip>{unread} unread</Chip>
        </div>
      </PageHeader>

      {composing && (
        <Card className="mb-4 border border-olive/30">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-ink">New Email</h2>
            <button onClick={() => setComposing(false)} aria-label="Close compose" className="text-ink/60 hover:text-ink">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleComposeSend} className="space-y-3">
            <input
              type="email"
              required
              value={composeTo}
              onChange={(e) => setComposeTo(e.target.value)}
              placeholder="To (e.g., colleague@company.com)"
              className="w-full rounded-xl bg-canvas px-3 py-2 text-sm outline-none"
            />
            <input
              type="text"
              required
              value={composeSubject}
              onChange={(e) => setComposeSubject(e.target.value)}
              placeholder="Subject"
              className="w-full rounded-xl bg-canvas px-3 py-2 text-sm outline-none"
            />
            <textarea
              required
              rows={4}
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
              placeholder="Write your message..."
              className="w-full resize-none rounded-xl bg-canvas p-3 text-sm outline-none"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setComposing(false)}>Cancel</Button>
              <Button type="submit" variant="dark"><Send size={14} /> Send Email</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="mb-4 space-y-3">
        <Tabs items={Object.keys(FOLDERS)} value={folder} onChange={changeFolder} />
        <div className="flex flex-wrap items-center gap-3">
          {!standard && <Tabs items={categories} value={category} onChange={setCategory} />}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter current view..." aria-label="Filter emails"
            className="rounded-full bg-card px-4 py-1.5 text-sm outline-none" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort emails" className="rounded-full bg-card px-3 py-1.5 text-sm outline-none">
            {Object.keys(SORTS).map((s) => <option key={s}>{s}</option>)}
          </select>
          <button onClick={() => setStarredOnly(!starredOnly)} aria-pressed={starredOnly}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${starredOnly ? 'bg-accent text-accent-ink' : 'bg-card text-ink'}`}>
            <Star size={14} />Starred
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 space-y-3">
          <div className="flex min-h-10 flex-wrap items-center gap-2 px-1 text-sm">
            <input type="checkbox" className="accent-olive" aria-label="Select all"
              checked={allChecked} onChange={() => setChecked(allChecked ? [] : list.map((e) => e.id))} />
            {bulkIds.length === 0 ? <span className="text-ink/60">{list.length} email{list.length === 1 ? '' : 's'}</span> : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{bulkIds.length} selected</span>
                <Button variant="ghost" onClick={() => { patch(bulkIds, { read: true }); setChecked([]) }}><MailOpen size={14} />Mark read</Button>
                <Button variant="ghost" onClick={() => move(bulkIds, 'archive')}><Archive size={14} />Archive</Button>
                <Button variant="ghost" onClick={() => move(bulkIds, 'trash')}><Trash2 size={14} />Delete</Button>
              </div>
            )}
          </div>
          {list.length === 0 && <Card>{query || category !== 'All' || starredOnly ? 'No emails match these filters.' : `Nothing in ${folder}.`}</Card>}
          {list.map((e) => (
            <EmailItem key={e.id} email={e} active={e.id === selected?.id} checked={checked.includes(e.id)}
              onOpen={open} onCheck={toggleCheck} onStar={(m) => patch(m.id, { starred: !m.starred })} />
          ))}
        </div>

        {selected && (
          <div className={`${reading ? 'fixed inset-0 z-50 overflow-auto bg-canvas p-4' : 'hidden'} min-w-0 lg:sticky lg:top-20 lg:z-auto lg:block lg:h-fit lg:overflow-visible lg:bg-transparent lg:p-0`}>
            <button className="mb-3 flex items-center gap-2 text-sm lg:hidden" onClick={() => setReading(false)}><ArrowLeft size={16} />Back to list</button>
            <Card className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="flex-1 break-words text-xl font-semibold">{selected.subject}</h2>
                {selected.replied && <Chip tone="mint">Replied</Chip>}
              </div>
              <p className="mt-1 break-words text-sm text-ink/60">{selected.from} · {selected.role} · {selected.time}</p>
              <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed">{selected.body}</p>

              {selected.sentMessages?.length > 0 && (
                <div className="mt-4 space-y-2 rounded-xl border border-olive/30 bg-lime/25 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-badge-ink">
                    <CheckCircle2 size={14} /> Sent Activity ({selected.sentMessages.length})
                  </p>
                  {selected.sentMessages.map((msg, i) => (
                    <div key={i} className="rounded-lg bg-canvas p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink/60">
                        <span className="font-semibold text-ink">{msg.actionType} → {msg.to}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap break-words text-ink/90">{msg.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {!standard && (
              <div className="mt-4 rounded-xl bg-mint p-3 text-sm">
                <p className="flex items-center gap-2 font-medium"><Sparkles size={15} />AI reasoning · {selected.match}% match</p>
                <p className="mt-1 text-ink/70">{selected.reason}</p>
                <label className="mt-3 flex items-center gap-2 text-xs text-ink/70">Wrong category?
                  <select value={selected.category} className="rounded-lg bg-canvas px-2 py-1 text-ink outline-none"
                    onChange={(e) => { patch(selected.id, { category: e.target.value }); notify(`Moved to ${e.target.value}. The AI will learn from this correction.`) }}>
                    {categories.slice(1).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {inFolder && !standard && aiActions.map((a) => <Button key={a.label} variant={a.variant} onClick={a.run}>{a.label}</Button>)}
                <Button onClick={() => replyRef.current?.focus()}>Quick reply</Button>
              </div>

              <textarea ref={replyRef} value={reply} onChange={(e) => setReply(e.target.value)} rows={3} aria-label="Quick reply"
                placeholder={`Reply to ${selected.from}...`} className="mt-4 w-full resize-none rounded-xl bg-canvas p-3 text-sm outline-none" />
              <Button variant="dark" className="mt-2" onClick={sendReply} disabled={!reply.trim()}><Send size={14} />Send reply</Button>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-ink/10 pt-4">
                <Button variant="ghost" onClick={() => patch(selected.id, { read: !selected.read })}>
                  {selected.read ? <Mail size={15} /> : <MailOpen size={15} />}{selected.read ? 'Mark unread' : 'Mark read'}
                </Button>
                {inFolder ? (
                  <>
                    {folder === 'Inbox' && <Button variant="ghost" onClick={() => move([selected.id], 'snoozed', 'Snoozed until tomorrow, 9:00 AM')}><AlarmClock size={15} />Snooze</Button>}
                    <Button variant="ghost" onClick={() => move([selected.id], 'archive')}><Archive size={15} />Archive</Button>
                  </>
                ) : <Button variant="ghost" onClick={() => move([selected.id], 'inbox')}><RotateCcw size={15} />Restore</Button>}
                {folder !== 'Trash' && <Button variant="ghost" onClick={() => move([selected.id], 'trash')}><Trash2 size={15} />Delete</Button>}
                {folder === 'Snoozed' && <Button variant="ghost" onClick={() => move([selected.id], 'inbox')}>Bring back now</Button>}
              </div>
            </Card>
          </div>
        )}
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}
