import { getStep } from '../lib/steps'
import { cx } from './ui'

export default function ProductThumb({ product, size = 'md', className }) {
  const s = getStep(product.category)
  const Icon = s.icon
  const dims = { sm: 'h-10 w-10 rounded-xl', md: 'h-14 w-14 rounded-2xl', lg: 'h-28 w-28 rounded-3xl', xl: 'h-44 w-full rounded-3xl' }[size]
  if (product.imageUrl) {
    return <img src={product.imageUrl} alt="" className={cx('shrink-0 object-cover ring-1 ring-stone-200', dims, className)} />
  }
  return (
    <div className={cx('flex shrink-0 items-center justify-center ring-1', s.tone, dims, className)}>
      <Icon className={size === 'xl' || size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'} />
    </div>
  )
}
