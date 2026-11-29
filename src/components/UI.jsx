const tones = {
  lime: 'bg-lime text-badge-ink',
  mint: 'bg-mint text-ink',
  pane: 'bg-pane text-ink',
  plum: 'bg-plum/40 text-ink',
  red: 'bg-red-100 text-red-900',
  orchid: 'bg-plum/40 text-ink',
  dark: 'bg-steel text-white',
}

export const Card = ({ className = '', children }) => (
  <section className={`rounded-xl border border-ink/10 bg-surface p-5 ${className}`}>{children}</section>
)

export const Badge = ({ tone = 'lime', children }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.lime}`}>
    {children}
  </span>
)

export const Btn = ({ variant = 'ghost', className = '', ...p }) => (
  <button
    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
      variant === 'dark'
        ? 'bg-steel text-white hover:opacity-90'
        : variant === 'danger'
        ? 'bg-red-100 text-red-900 hover:bg-red-200'
        : variant === 'soft'
        ? 'bg-mint text-ink hover:bg-lime'
        : 'bg-pane text-ink hover:bg-mint/70'
    } ${className}`}
    {...p}
  />
)

export const PageHead = ({ kicker, title, sub, children }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      {kicker && <p className="text-xs font-medium text-olive">{kicker}</p>}
      <h1 className="text-3xl font-bold tracking-tight text-ink">{title}</h1>
      {sub && <p className="mt-1 max-w-xl text-ink/75">{sub}</p>}
    </div>
    <div className="flex gap-2">{children}</div>
  </header>
)

export const Button = Btn
export const Chip = Badge
export const PageHeader = PageHead

export const Tabs = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {items.map((item) => (
      <button
        key={item}
        onClick={() => onChange(item)}
        className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
          value === item ? 'bg-accent text-accent-ink' : 'bg-pane text-ink hover:bg-mint/70'
        }`}
      >
        {item}
      </button>
    ))}
  </div>
)
