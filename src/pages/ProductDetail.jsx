import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ListOrdered, Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import BackLink from '../components/BackLink'
import ProductThumb from '../components/ProductThumb'
import { StepBadge } from '../components/StepBadge'
import ActiveChip from '../components/ActiveChip'
import RoutinePicker from '../components/RoutinePicker'
import { ConfirmDialog } from '../components/Modal'
import { timeLabel } from '../components/RoutineCard'
import { useToast } from '../components/Toast'
import { Button, Card } from '../components/ui'
import { getStep } from '../lib/steps'
import NotFound from './NotFound'

export default function ProductDetail() {
  const { id } = useParams()
  const { productsById, routines, deleteProduct } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const [picker, setPicker] = useState(false)
  const product = productsById[id]
  if (!product) return <NotFound what="product" />

  const usedIn = routines.filter((r) => r.items.some((i) => i.productId === id))

  return (
    <div className="animate-fade-in space-y-5">
      <BackLink to="/products" label="Library" />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row">
          <ProductThumb product={product} size="lg" className="mx-auto sm:mx-0" />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="text-sm font-medium uppercase tracking-wide text-stone-500">{product.brand}</div>
            <h1 className="mt-0.5 text-2xl font-semibold leading-tight tracking-tight text-stone-900">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <StepBadge step={product.category} />
              {product.volume && <span className="text-sm text-stone-500">{product.volume}</span>}
            </div>
            {product.description && <p className="mt-3 text-sm leading-relaxed text-stone-600">{product.description}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-stone-100 p-3">
          <Button size="sm" onClick={() => setPicker(true)}><Plus className="h-4 w-4" /> Add to routine</Button>
          <Button size="sm" variant="secondary" to={`/products/${id}/edit`}><Pencil className="h-4 w-4" /> Edit</Button>
          <Button size="sm" variant="danger-ghost" className="ml-auto" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold text-stone-900">Key actives</h2>
        {product.actives.length ? (
          <div className="flex flex-wrap gap-2">{product.actives.map((a) => <ActiveChip key={a} name={a} className="text-sm" />)}</div>
        ) : <p className="text-sm text-stone-500">No key actives listed. <Link to={`/products/${id}/edit`} className="text-brand-700 hover:underline">Add some</Link></p>}
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold text-stone-900">Used in</h2>
        {usedIn.length ? (
          <ul className="divide-y divide-stone-100">
            {usedIn.map((r) => {
              const item = r.items.find((i) => i.productId === id)
              return (
                <li key={r.id}>
                  <Link to={`/routines/${r.id}`} className="flex items-center justify-between py-2.5 text-sm hover:text-brand-700">
                    <span className="flex items-center gap-2"><ListOrdered className="h-4 w-4 text-stone-400" /> {r.name}</span>
                    <span className="text-xs text-stone-500">{timeLabel[r.timeOfDay]} · {getStep(item.step).label} step</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : <p className="text-sm text-stone-500">Not in any routine yet.</p>}
      </Card>

      <RoutinePicker open={picker} onClose={() => setPicker(false)} product={product} />
      <ConfirmDialog
        open={confirm} onClose={() => setConfirm(false)} title="Delete product?"
        message={`“${product.name}” will be removed from your library${usedIn.length ? ` and from ${usedIn.length} routine${usedIn.length > 1 ? 's' : ''}` : ''}.`}
        onConfirm={() => { deleteProduct(id); toast('Product deleted'); navigate('/products') }}
      />
    </div>
  )
}
