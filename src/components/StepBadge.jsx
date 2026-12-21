import { getStep } from '../lib/steps'
import { cx } from './ui'

export function StepIcon({ step, size = 'md' }) {
  const s = getStep(step)
  const Icon = s.icon
  const box = size === 'sm' ? 'h-7 w-7 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-9 w-9 rounded-xl'
  const ic = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-4.5 w-4.5'
  return <span className={cx('inline-flex shrink-0 items-center justify-center ring-1', s.tone, box)}><Icon className={ic} /></span>
}

export function StepBadge({ step, className }) {
  const s = getStep(step)
  const Icon = s.icon
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1', s.tone, className)}>
      <Icon className="h-3 w-3" /> {s.label}
    </span>
  )
}
