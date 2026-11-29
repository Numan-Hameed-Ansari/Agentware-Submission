import { useState, useEffect, useCallback } from 'react'
import { Key, Eye, EyeOff, CheckCircle2, AlertTriangle, Save, RefreshCw, Sparkles, Cloud, Shield } from 'lucide-react'
import { Card, PageHeader, Button } from '../components/UI.jsx'
import { api } from '../services/api.js'

const KEY_FIELDS = [
  {
    group: 'AI Language Model',
    icon: Sparkles,
    description: 'Connect an LLM to power AI triage, smart replies, and the AI Copilot chat.',
    fields: [
      { key: 'gemini_api_key', label: 'Gemini API Key', placeholder: 'AIza...', connectedKey: 'gemini_connected' },
      { key: 'openai_api_key', label: 'OpenAI API Key', placeholder: 'sk-...', connectedKey: 'openai_connected' },
      { key: 'llm_provider', label: 'LLM Provider', type: 'select', options: ['mock', 'gemini', 'openai'] },
    ],
  },
  {
    group: 'Google Workspace',
    icon: Cloud,
    description: 'Connect your Gmail inbox and Google Calendar for real email and event data.',
    fields: [
      { key: 'google_client_id', label: 'Google Client ID', placeholder: '123456789.apps.googleusercontent.com', connectedKey: 'google_connected' },
      { key: 'google_client_secret', label: 'Google Client Secret', placeholder: 'GOCSPX-...' },
      { key: 'google_refresh_token', label: 'Google Refresh Token', placeholder: '1//0a...' },
    ],
  },
  {
    group: 'Agent Behavior',
    icon: Shield,
    description: 'Control how the agent operates — mock mode uses built-in demo data with no external calls.',
    fields: [
      { key: 'mock_mode', label: 'Mock Mode', type: 'toggle' },
    ],
  },
]

export default function Settings() {
  const [saved, setSaved] = useState({})
  const [form, setForm] = useState({})
  const [visibility, setVisibility] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  const loadKeys = useCallback(async () => {
    try {
      setLoading(true)
      const data = await api.getKeys()
      setSaved(data)
      setForm({
        llm_provider: data.llm_provider || 'mock',
        mock_mode: data.mock_mode ?? true,
      })
    } catch {
      setToast({ type: 'error', msg: 'Failed to load settings' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadKeys() }, [loadKeys])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {}
      for (const group of KEY_FIELDS) {
        for (const field of group.fields) {
          if (form[field.key] !== undefined) {
            payload[field.key] = form[field.key]
          }
        }
      }
      const result = await api.updateKeys(payload)
      setSaved(result.current)
      setForm((prev) => ({
        ...prev,
        llm_provider: result.current.llm_provider || 'mock',
        mock_mode: result.current.mock_mode ?? true,
      }))
      // Keep masked values loaded from backend
      setToast({ type: 'success', msg: `Updated ${result.updated_fields.length} setting(s) successfully` })
    } catch (err) {
      setToast({ type: 'error', msg: err.message || 'Failed to save settings' })
    } finally {
      setSaving(false)
    }
  }

  const toggleVisibility = (key) => setVisibility((prev) => ({ ...prev, [key]: !prev[key] }))

  if (loading) {
    return (
      <>
        <PageHeader title="Bring Your Own Key" sub="Configure external API keys to unlock full AI capabilities." />
        <Card><p className="text-center text-ink/60 py-8">Loading settings…</p></Card>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Bring Your Own Key" sub="Configure external API keys to unlock full AI capabilities. Everything works in Mock Mode without any keys." />

      {toast && (
        <div className={`mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${toast.type === 'success' ? 'bg-lime text-badge-ink' : 'bg-red-100 text-red-900'}`}>
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          {toast.msg}
        </div>
      )}

      <div className="space-y-6">
        {KEY_FIELDS.map(({ group, icon: Icon, description, fields }) => (
          <Card key={group}>
            <div className="flex items-center gap-3 mb-1">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-mint">
                <Icon size={18} className="text-ink" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">{group}</h3>
                <p className="text-xs text-ink/60">{description}</p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {fields.map((field) => {
                if (field.type === 'toggle') {
                  const checked = form[field.key] ?? saved[field.key] ?? true
                  return (
                    <div key={field.key} className="flex items-center justify-between rounded-xl bg-pane px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-ink">{field.label}</p>
                        <p className="text-xs text-ink/60">
                          {checked ? 'Using built-in demo data (no external API calls)' : 'Using real Gmail & Calendar APIs'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleChange(field.key, !checked)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-olive' : 'bg-ink/20'}`}
                      >
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'left-[22px]' : 'left-0.5'}`} />
                      </button>
                    </div>
                  )
                }

                if (field.type === 'select') {
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-sm font-medium text-ink">{field.label}</label>
                      <select
                        value={form[field.key] ?? saved[field.key] ?? 'mock'}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                        className="w-full rounded-lg border border-ink/15 bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-olive"
                      >
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}{opt === 'mock' ? ' (No key needed)' : ''}</option>
                        ))}
                      </select>
                    </div>
                  )
                }

                // Text/key input
                const isConnected = field.connectedKey ? saved[field.connectedKey] : Boolean(saved[field.key])
                const maskedValue = saved[field.key]
                const displayVal = form[field.key] !== undefined ? form[field.key] : (maskedValue || '')

                return (
                  <div key={field.key}>
                    <label className="mb-1 flex items-center gap-2 text-sm font-medium text-ink">
                      {field.label}
                      {isConnected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[10px] font-semibold text-badge-ink">
                          <CheckCircle2 size={10} /> Connected
                        </span>
                      )}
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/30">
                        <Key size={14} />
                      </span>
                      <input
                        type={visibility[field.key] ? 'text' : 'password'}
                        value={displayVal}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full rounded-lg border border-ink/15 bg-canvas py-2.5 pl-9 pr-10 text-sm text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-olive"
                      />
                      <button
                        type="button"
                        onClick={() => toggleVisibility(field.key)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
                      >
                        {visibility[field.key] ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        ))}

        <div className="flex items-center gap-3">
          <Button variant="dark" onClick={handleSave} disabled={saving}>
            {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? 'Saving…' : 'Save Settings'}
          </Button>
          <Button onClick={loadKeys}>
            <RefreshCw size={15} /> Reload
          </Button>
        </div>

        <Card className="bg-mint/40 border-olive/20">
          <p className="text-sm text-ink">
            <strong>🔒 Security:</strong> Keys are stored server-side in memory and persisted to a local <code className="rounded bg-pane px-1">.env</code> file (gitignored). They are never sent to any third party except the configured API provider. No keys are committed to the repository.
          </p>
        </Card>
      </div>
    </>
  )
}
