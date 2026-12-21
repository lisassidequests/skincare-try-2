import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClipboardList, Copy, FlaskConical, Layers, ListOrdered, Package, Pencil, Plus, StickyNote, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { groupRoutine, routineActives } from '../lib/routine'
import { getStep } from '../lib/steps'
import BackLink from '../components/BackLink'
import { StepIcon } from '../components/StepBadge'
import ActiveChip, { ActiveList } from '../components/ActiveChip'
import ProductThumb from '../components/ProductThumb'
import { ConfirmDialog } from '../components/Modal'
import { timeIcon, timeLabel } from '../components/RoutineCard'
import { useToast } from '../components/Toast'
import { Button, Card, EmptyState, Stat } from '../components/ui'
import NotFound from './NotFound'

export default function RoutineDetails() {
  const { id } = useParams()
  const { routines, productsById, deleteRoutine, duplicateRoutine } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const routine = routines.find((r) => r.id === id)
  if (!routine) return <NotFound what="routine" />

  const groups = groupRoutine(routine, productsById)
  const actives = routineActives(routine, productsById)
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const TimeIcon = timeIcon[routine.timeOfDay]
  let n = 0

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <BackLink to="/routines" label="Routines" />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-medium text-stone-500"><TimeIcon className="h-4 w-4" /> {timeLabel[routine.timeOfDay]} routine</div>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900">{routine.name}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button to={`/routines/${id}/summary`} size="sm"><ClipboardList className="h-4 w-4" /> Esthetician summary</Button>
            <Button to={`/routines/${id}/edit`} size="sm" variant="secondary"><Pencil className="h-4 w-4" /> Edit</Button>
            <Button size="sm" variant="secondary" onClick={() => { const c = duplicateRoutine(id); toast('Routine duplicated'); navigate(`/routines/${c.id}`) }}><Copy className="h-4 w-4" /> Duplicate</Button>
            <Button size="sm" variant="danger-ghost" onClick={() => setConfirm(true)} aria-label="Delete routine"><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>
        {routine.notes && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50/70 px-3 py-2 text-sm text-amber-900"><StickyNote className="mt-0.5 h-4 w-4 shrink-0" /> {routine.notes}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Products" value={total} icon={Package} />
        <Stat label="Steps" value={groups.length} icon={Layers} />
        <Stat label="Actives" value={actives.length} icon={FlaskConical} />
      </div>

      {groups.length === 0 ? (
        <EmptyState icon={ListOrdered} title="This routine is empty" action={<Button to={`/routines/${id}/edit`}><Plus className="h-4 w-4" /> Add products</Button>}>
          Add products from your library to build out the steps.
        </EmptyState>
      ) : (
        <section>
          <h2 className="mb-3 font-semibold text-stone-900">Step by step</h2>
          <ol className="relative">
            {groups.map((g, gi) => {
              const step = getStep(g.step)
              const stepActives = [...new Set(g.items.flatMap((i) => i.product.actives))]
              return (
                <li key={g.step} className="relative flex gap-4 pb-6 last:pb-0">
                  {gi < groups.length - 1 && <span className="absolute left-6 top-12 bottom-0 w-px bg-stone-200" aria-hidden />}
                  <StepIcon step={g.step} size="lg" />
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-stone-900">{step.label}</h3>
                      <span className="text-xs text-stone-400">Step {gi + 1}</span>
                    </div>
                    <div className="mt-2 space-y-2">
                      {g.items.map((item) => {
                        n += 1
                        return (
                          <Card key={item.productId} as={Link} to={`/products/${item.productId}`} className="flex items-start gap-3 p-3 transition hover:ring-brand-200">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-900 text-[11px] font-semibold text-white">{n}</span>
                            <ProductThumb product={item.product} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-stone-900">{item.product.name}</div>
                              <div className="mb-1.5 text-xs text-stone-500">{item.product.brand}</div>
                              <ActiveList actives={item.product.actives} />
                            </div>
                          </Card>
                        )
                      })}
                    </div>
                    {g.items.length > 1 && stepActives.length > 0 && (
                      <p className="mt-2 text-xs text-stone-500">Actives in this step: {stepActives.join(', ')}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {actives.length > 0 && (
        <Card className="p-5">
          <h2 className="mb-1 font-semibold text-stone-900">All actives in this routine</h2>
          <p className="mb-3 text-xs text-stone-500">Deduplicated across every step. ×n = number of products containing it. Amber = potent actives to mention to your esthetician.</p>
          <div className="flex flex-wrap gap-2">
            {actives.map((a) => <ActiveChip key={a.name} name={a.name} count={a.products.length} className="text-sm" />)}
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={confirm} onClose={() => setConfirm(false)} title="Delete routine?"
        message={`“${routine.name}” will be deleted. Your products stay in your library.`}
        onConfirm={() => { deleteRoutine(id); toast('Routine deleted'); navigate('/routines') }}
      />
    </div>
  )
}
