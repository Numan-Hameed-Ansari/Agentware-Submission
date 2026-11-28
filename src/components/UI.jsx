const tones = {
  lime: 'bg-lime text-olive', pane: 'bg-pane text-ink', red: 'bg-red-100 text-alert',
  orchid: 'bg-orchid/40 text-purple-900', dark: 'bg-steel text-white'
}
export const Card = ({ className = '', children }) => (
  <section className={`rounded-xl bg-white/60 border border-ink/10 p-5 ${className}`}>{children}</section>
)
export const Badge = ({ tone = 'lime', children }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
)
export const Btn = ({ variant = 'ghost', className = '', ...p }) => (
  <button
    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
      variant === 'dark' ? 'bg-steel text-white hover:bg-ink' : 'bg-pane hover:bg-lime/60'
    } ${className}`}
    {...p}
  />
)
export const PageHead = ({ kicker, title, sub, children }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      {kicker && <p className="text-xs font-medium text-olive">{kicker}</p>}
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {sub && <p className="mt-1 max-w-xl text-ink/70">{sub}</p>}
    </div>
    <div className="flex gap-2">{children}</div>
  </header>
)

// Aliases expected by other components
export const Button = Btn
export const Chip = Badge
export const PageHeader = PageHead

// Tabs component used across multiple pages
export const Tabs = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-1">
    {items.map((item) => (
      <button
        key={item}
        onClick={() => onChange(item)}
        className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
          value === item ? 'bg-olive text-white' : 'bg-pane hover:bg-lime/60'
        }`}
      >
        {item}
      </button>
    ))}
  </div>
)
