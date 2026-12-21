import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Plus } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { STEPS, TIME_OF_DAY } from '../lib/steps'
import Modal from './Modal'
import { Button, Field, Select, cx } from './ui'
import { useToast } from './Toast'

/** "Add to routine" sheet: pick a routine + step for a product. */
export default function RoutinePicker({ open, onClose, product, onDone }) {
  const { routines, addProductToRoutine } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const [routineId, setRoutineId] = useState(null)
  const [step, setStep] = useState(product?.category || '')

  if (!product) return null
  const close = () => { setRoutineId(null); onClose() }

  const add = () => {
    addProductToRoutine(routineId, product.id, step || product.category)
    const r = routines.find((x) => x.id === routineId)
    toast(`Added to ${r?.name}`)
    close()
    onDone?.(routineId)
  }

  return (
    <Modal
      open={open} onClose={close} title="Add to a routine"
      footer={<>
        <Button variant="ghost" onClick={close}>Cancel</Button>
        <Button disabled={!routineId} onClick={add}>Add to routine</Button>
      </>}
    >
      <p className="mb-3 text-sm text-stone-500">Adding <span className="font-medium text-stone-800">{product.name}</span></p>
      <div className="space-y-2">
        {routines.map((r) => {
          const already = r.items.some((i) => i.productId === product.id)
          const selected = routineId === r.id
          return (
            <button
              key={r.id} type="button" disabled={already} onClick={() => setRoutineId(r.id)}
              className={cx(
                'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left ring-1 transition',
                selected ? 'bg-brand-50 ring-brand-300' : 'ring-stone-200 hover:bg-stone-50',
                already && 'opacity-50',
              )}
            >
              <span>
                <span className="block text-sm font-medium text-stone-900">{r.name}</span>
                <span className="text-xs text-stone-500">{TIME_OF_DAY.find((t) => t.id === r.timeOfDay)?.label} · {r.items.length} products{already ? ' · already added' : ''}</span>
              </span>
              {selected && <Check className="h-4 w-4 text-brand-600" />}
            </button>
          )
        })}
        <button type="button" onClick={() => navigate(`/routines/new?add=${product.id}`)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-700 border border-dashed border-brand-200 hover:bg-brand-50">
          <Plus className="h-4 w-4" /> Create a new routine with this product
        </button>
      </div>
      {routineId && (
        <div className="mt-4">
          <Field label="As which step?">
            <Select value={step || product.category} onChange={(e) => setStep(e.target.value)}>
              {STEPS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </Select>
          </Field>
        </div>
      )}
    </Modal>
  )
}
