import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, ShieldCheck } from 'lucide-react'
import { api } from '../services/api.js'
import { Button, Card, Chip, PageHeader } from '../components/UI.jsx'

const STORAGE_KEY = 'mainalyzer_chat_history'

const DEFAULT_MESSAGES = [
  {
    role: 'assistant',
    content:
      "Hello! I am your **MAINALYZER AI Copilot**.\n\nI have live visibility into your triaged inbox, scheduled meetings, and pending safety approvals. Ask me anything, or try one of the prompt suggestions below!",
    model: 'mainalyzer-agent',
  },
]

export default function AssistantChat() {
  const [messages, setMessages] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : DEFAULT_MESSAGES
    } catch {
      return DEFAULT_MESSAGES
    }
  })
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {}
  }, [messages])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const clearChat = () => {
    setMessages(DEFAULT_MESSAGES)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {}
  }

  const handleSend = async (textToSend) => {
    const q = textToSend || input
    if (!q.trim() || loading) return

    const newMsgs = [...messages, { role: 'user', content: q }]
    setMessages(newMsgs)
    if (!textToSend) setInput('')
    setLoading(true)

    try {
      const history = newMsgs.slice(-6).map((m) => ({ role: m.role, content: m.content }))
      const res = await api.askChat(q, history)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          model: res.model_used,
          grounding: res.grounding_data,
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ Failed to get answer: ${err.message || 'Server error'}. Please ensure the backend is running.`,
          model: 'error',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const suggestions = [
    'What urgent emails need a response?',
    'Do I have any calendar conflicts today?',
    'What sensitive actions are waiting in the approval queue?',
    'Is the emergency Kill Switch active?',
  ]

  return (
    <>
      <PageHeader
        title="AI Assistant & Q&A"
        sub="Ask any question about your inbox, scheduled meetings, or safety state. Grounded directly in real-time agent context."
      >
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="text-xs" onClick={clearChat}>
            Clear History
          </Button>
          <span className="flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-badge-ink">
            <Sparkles size={14} /> Gemini / Context-Engine Active
          </span>
        </div>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="flex h-[620px] flex-col rounded-2xl border border-ink/10 bg-surface p-4 shadow-sm">
          <div className="flex-1 space-y-4 overflow-y-auto p-2">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate text-white">
                    <Bot size={16} />
                  </span>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-steel text-white'
                      : 'border border-ink/10 bg-canvas text-ink'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.model && (
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-ink/10 pt-1 text-[11px] opacity-70">
                      <span>Model: {m.model}</span>
                      {m.grounding && <span>{m.grounding.pending_approvals} approvals pending</span>}
                    </div>
                  )}
                </div>
                {m.role === 'user' && (
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-olive text-white">
                    <User size={16} />
                  </span>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate text-white">
                  <Bot size={16} />
                </span>
                <div className="rounded-2xl border border-ink/10 bg-canvas p-3 text-xs italic text-ink/60">
                  MAINALYZER is analyzing context and formulating response...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="mt-3 flex items-center gap-2 border-t border-ink/10 pt-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your emails, schedule, or pending actions..."
              className="flex-1 rounded-xl bg-card px-4 py-2.5 text-sm outline-none placeholder:text-ink/50"
            />
            <Button variant="dark" type="submit" disabled={!input.trim() || loading}>
              <Send size={15} /> Send
            </Button>
          </form>
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="flex items-center gap-2 font-semibold">
              <Sparkles size={16} /> Quick Inquiries
            </h2>
            <p className="mt-1 text-xs text-ink/60">Click any prompt to ask the copilot:</p>
            <div className="mt-3 space-y-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(s)}
                  className="w-full rounded-xl bg-canvas p-2.5 text-left text-xs font-medium text-ink transition-colors hover:bg-mint"
                >
                  {s}
                </button>
              ))}
            </div>
          </Card>

          <Card className="bg-mint/60">
            <h2 className="flex items-center gap-2 font-semibold">
              <ShieldCheck size={16} /> Grounded Autonomy
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink/80">
              Unlike generic chatbots, MAINALYZER’s AI answers are grounded in <b>live SQLite state</b>, including sanitized email threads, calendar events, and quarantined approval gates.
            </p>
          </Card>
        </div>
      </div>
    </>
  )
}
