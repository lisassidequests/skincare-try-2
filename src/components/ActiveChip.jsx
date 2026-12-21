import { TriangleAlert } from 'lucide-react'
import { isStrongActive } from '../lib/steps'
import { cx } from './ui'

export default function ActiveChip({ name, count, className }) {
  const strong = isStrongActive(name)
  return (
    <span
      title={strong ? 'Potent active — worth mentioning to your esthetician' : undefined}
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize',
        strong ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200' : 'bg-stone-100 text-stone-700',
        className,
      )}
    >
      {strong && <TriangleAlert className="h-3 w-3" />}
      {name}
      {count > 1 && <span className="ml-0.5 rounded-full bg-white/70 px-1 text-[10px] text-stone-500">×{count}</span>}
    </span>
  )
}

export function ActiveList({ actives = [], max, empty = 'No key actives listed' }) {
  if (!actives.length) return <span className="text-xs text-stone-400">{empty}</span>
  const shown = max ? actives.slice(0, max) : actives
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((a) => <ActiveChip key={a} name={a} />)}
      {max && actives.length > max && <span className="text-xs text-stone-400 self-center">+{actives.length - max} more</span>}
    </div>
  )
}
