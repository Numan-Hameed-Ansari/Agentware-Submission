import { Star } from 'lucide-react'
import { Chip } from './UI.jsx'

const tone = { Urgent: 'red', Finance: 'plum', 'Work / Projects': 'mint', Newsletters: 'lime', Spam: 'lime' }

export default function EmailItem({ email, active, checked, onOpen, onCheck, onStar }) {
  const weight = email.read ? '' : 'font-semibold'
  return (
    <div className={`flex items-start gap-2 rounded-2xl p-3 transition-colors ${active ? 'bg-mint' : 'bg-card hover:bg-mint/60'}`}>
      <input type="checkbox" className="mt-3 accent-olive" checked={checked} onChange={() => onCheck(email.id)} aria-label={`Select email from ${email.from}`} />
      <button onClick={() => onOpen(email.id)} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-semibold">{email.from.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
          <div className="min-w-0 flex-1">
            <p className={`truncate text-sm ${weight}`}>{email.from}</p>
            <p className="text-xs text-ink/60">{email.time}</p>
          </div>
          <Chip tone={tone[email.category]}>{email.category}</Chip>
        </div>
        <p className={`mt-2 truncate text-sm ${weight}`}>{email.subject}</p>
        <p className="truncate text-xs text-ink/60">{email.body}</p>
      </button>
      <button onClick={() => onStar(email)} aria-label={email.starred ? 'Remove star' : 'Star email'} className="mt-2">
        <Star size={17} className={email.starred ? 'fill-olive text-olive' : 'text-ink/40'} />
      </button>
    </div>
  )
}
