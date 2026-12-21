import { Link } from 'react-router-dom'
import ProductThumb from './ProductThumb'
import { StepBadge } from './StepBadge'
import { ActiveList } from './ActiveChip'
import { Card } from './ui'

export default function ProductCard({ product, view = 'grid' }) {
  if (view === 'list') {
    return (
      <Card as={Link} to={`/products/${product.id}`} className="flex items-center gap-3 p-3 transition hover:ring-brand-200 hover:shadow-md">
        <ProductThumb product={product} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-stone-900">{product.name}</div>
          <div className="truncate text-xs text-stone-500">{product.brand}{product.volume ? ` · ${product.volume}` : ''}</div>
        </div>
        <StepBadge step={product.category} className="hidden sm:inline-flex" />
      </Card>
    )
  }
  return (
    <Card as={Link} to={`/products/${product.id}`} className="flex flex-col gap-3 p-4 transition hover:ring-brand-200 hover:shadow-md">
      <div className="flex items-start gap-3">
        <ProductThumb product={product} />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium uppercase tracking-wide text-stone-500">{product.brand}</div>
          <div className="line-clamp-2 font-medium leading-snug text-stone-900">{product.name}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <StepBadge step={product.category} />
        {product.volume && <span className="text-xs text-stone-400">{product.volume}</span>}
      </div>
      <ActiveList actives={product.actives} max={3} />
    </Card>
  )
}
