import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { STEPS, TIME_OF_DAY, getStep } from '../lib/steps'
import { groupRoutine, routineActives } from '../lib/routine'
import BackLink from '../components/BackLink'
import ProductThumb from '../components/ProductThumb'
import ProductForm from '../components/ProductForm'
import Modal from '../components/Modal'
import { StepBadge, StepIcon } from '../components/StepBadge'
import ActiveChip from '../components/ActiveChip'
import { useToast } from '../components/Toast'
import { Button, Card, Field, Input, Select, Textarea, cx } from '../components/ui'
import NotFound from './NotFound'

const WIZARD = ['Products', 'Steps', 'Order', 'Review']

export default function RoutineBuilder() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { routines, products, productsById, saveRoutine, addProduct } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const existing = id ? routines.find((r) => r.id === id) : null

  const [wizard, setWizard] = useState(0)
  const [name, setName] = useState(existing?.name || '')
  const [timeOfDay, setTimeOfDay] = useState(existing?.timeOfDay || (new Date().getHours() < 15 ? 'am' : 'pm'))
  const [notes, setNotes] = useState(existing?.notes || '')
  const [items, setItems] = useState(() => {
    if (existing) return existing.items.map((i) => ({ ...i }))
    const pre = params.get('add') && productsById[params.get('add')]
    return pre ? [{ productId: pre.id, step: pre.category }] : []
  })
  const [errors, setErrors] = useState({})

  if (id && !existing) return <NotFound what="routine" />

  const draft = { name, timeOfDay, notes, items }

  const validateStep1 = () => {
    const err = {}
    if (!name.trim()) err.name = 'Give your routine a name'
    if (!items.length) err.items = 'Select at least one product'
    setErrors(err)
    return !Object.keys(err).length
  }

  const next = () => {
    if (wizard === 0 && !validateStep1()) return
    if (wizard < WIZARD.length - 1) { setWizard(wizard + 1); window.scrollTo(0, 0) } else {
      const saved = saveRoutine({ ...(existing ? { id: existing.id } : {}), ...draft, name: name.trim() })
      toast(existing ? 'Routine updated' : 'Routine created')
      navigate(`/routines/${saved.id}`)
    }
  }
  const back = () => { setWizard(wizard - 1); window.scrollTo(0, 0) }

  const toggle = (p) => { if (errors.items) setErrors((e) => ({ ...e, items: undefined })); setItems((cur) => (cur.some((i) => i.productId === p.id) ? cur.filter((i) => i.productId !== p.id) : [...cur, { productId: p.id, step: p.category }])) }
  const setStep = (productId, step) => setItems((cur) => cur.map((i) => (i.productId === productId ? { ...i, step } : i)))
  const remove = (productId) => setItems((cur) => cur.filter((i) => i.productId !== productId))
  const move = (productId, dir) => setItems((cur) => {
    const idx = cur.findIndex((i) => i.productId === productId)
    const step = cur[idx].step
    let j = idx + dir
    while (j >= 0 && j < cur.length && cur[j].step !== step) j += dir
    if (j < 0 || j >= cur.length) return cur
    const copy = [...cur];
    [copy[idx], copy[j]] = [copy[j], copy[idx]]
    return copy
  })

  return (
    <div className="animate-fade-in mx-auto max-w-2xl">
      <BackLink to={existing ? `/routines/${existing.id}` : '/routines'} label="Cancel" />
      <h1 className="mb-4 text-2xl font-semibold tracking-tight text-stone-900">{existing ? `Edit “${existing.name}”` : 'New routine'}</h1>

      {/* Progress */}
      <ol className="mb-6 flex items-center gap-2">
        {WIZARD.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <button
              type="button"
              disabled={i > wizard}
              onClick={() => setWizard(i)}
              className={cx('flex items-center gap-2 text-sm font-medium', i <= wizard ? 'text-stone-900' : 'text-stone-400')}
            >
              <span className={cx(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                i < wizard ? 'bg-brand-600 text-white' : i === wizard ? 'bg-stone-900 text-white' : 'bg-stone-200 text-stone-500',
              )}>
                {i < wizard ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={cx(i !== wizard && 'hidden sm:inline')}>{label}</span>
            </button>
            {i < WIZARD.length - 1 && <span className={cx('h-px flex-1', i < wizard ? 'bg-brand-300' : 'bg-stone-200')} />}
          </li>
        ))}
      </ol>

      {wizard === 0 && (
        <SelectStep {...{ name, setName: (v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })) }, timeOfDay, setTimeOfDay, items, toggle, errors, products, addProduct, toast }} />
      )}
      {wizard === 1 && <AssignStep items={items} productsById={productsById} setStep={setStep} remove={remove} />}
      {wizard === 2 && <OrderStep draft={draft} productsById={productsById} move={move} />}
      {wizard === 3 && <ReviewStep draft={draft} productsById={productsById} notes={notes} setNotes={setNotes} />}

      <div className="sticky bottom-20 z-20 mt-6 md:bottom-4">
        <Card className="flex items-center justify-between gap-3 p-2 shadow-lg">
          {wizard > 0 ? <Button variant="ghost" onClick={back}><ChevronLeft className="h-4 w-4" /> Back</Button> : <span className="pl-3 text-sm text-stone-500">{items.length} selected</span>}
          <Button onClick={next}>
            {wizard === WIZARD.length - 1 ? <><Check className="h-4 w-4" /> {existing ? 'Save changes' : 'Create routine'}</> : <>Next: {WIZARD[wizard + 1]} <ChevronRight className="h-4 w-4" /></>}
          </Button>
        </Card>
      </div>
    </div>
  )
}

function SelectStep({ name, setName, timeOfDay, setTimeOfDay, items, toggle, errors, products, addProduct, toast }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [adding, setAdding] = useState(false)
  const selected = new Set(items.map((i) => i.productId))
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return products.filter((p) => (!cat || p.category === cat) && (!s || `${p.name} ${p.brand}`.toLowerCase().includes(s)))
  }, [products, q, cat])

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5">
        <Field label="Routine name" required error={errors.name} htmlFor="rname">
          <Input id="rname" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder="e.g. AM Routine, Retinol Night" />
        </Field>
        <Field label="When do you do it?">
          <div className="flex gap-2">
            {TIME_OF_DAY.map((t) => (
              <button key={t.id} type="button" onClick={() => setTimeOfDay(t.id)} className={cx('flex-1 rounded-xl py-2 text-sm font-medium ring-1', timeOfDay === t.id ? 'bg-brand-50 text-brand-700 ring-brand-300' : 'ring-stone-200 text-stone-600 hover:bg-stone-50')}>
                {t.label}
              </button>
            ))}
          </div>
        </Field>
      </Card>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-stone-900">Pick products from your library</h2>
          <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"><Plus className="h-4 w-4" /> New product</button>
        </div>
        {errors.items && <p className="mb-2 text-sm text-red-600">{errors.items}</p>}
        <div className="mb-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-9" />
          </div>
          <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-36! shrink-0">
            <option value="">All types</option>
            {STEPS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {list.map((p) => {
            const on = selected.has(p.id)
            return (
              <button key={p.id} type="button" onClick={() => toggle(p)} className={cx('flex items-center gap-3 rounded-2xl bg-white p-3 text-left ring-1 transition', on ? 'ring-2 ring-brand-500 bg-brand-50/40' : 'ring-stone-200 hover:ring-stone-300')}>
                <ProductThumb product={p} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-stone-900">{p.name}</div>
                  <div className="truncate text-xs text-stone-500">{p.brand} · {getStep(p.category).label}</div>
                </div>
                <span className={cx('flex h-5 w-5 shrink-0 items-center justify-center rounded-md ring-1', on ? 'bg-brand-600 text-white ring-brand-600' : 'ring-stone-300')}>
                  {on && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            )
          })}
          {list.length === 0 && <p className="col-span-full py-6 text-center text-sm text-stone-500">No products match.</p>}
        </div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a new product">
        <ProductForm
          showImage={false}
          submitLabel="Add & select"
          onCancel={() => setAdding(false)}
          onSubmit={(values) => { const p = addProduct(values); toggle(p); setAdding(false); toast('Product added and selected') }}
        />
      </Modal>
    </div>
  )
}

function AssignStep({ items, productsById, setStep, remove }) {
  return (
    <div>
      <h2 className="font-semibold text-stone-900">Which step is each product?</h2>
      <p className="mb-4 text-sm text-stone-500">We’ve guessed from each product’s category — change it if you use it differently.</p>
      <div className="space-y-2">
        {items.map((i) => {
          const p = productsById[i.productId]
          if (!p) return null
          return (
            <Card key={i.productId} className="flex flex-wrap items-center gap-3 p-3">
              <ProductThumb product={p} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-stone-900">{p.name}</div>
                <div className="truncate text-xs text-stone-500">{p.brand}</div>
              </div>
              <Select value={i.step} onChange={(e) => setStep(i.productId, e.target.value)} className="w-40! py-2">
                {STEPS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </Select>
              <Button variant="ghost" size="icon" onClick={() => remove(i.productId)} aria-label="Remove from routine"><X className="h-4 w-4" /></Button>
            </Card>
          )
        })}
        {items.length === 0 && <p className="py-6 text-center text-sm text-stone-500">No products selected — go back to add some.</p>}
      </div>
    </div>
  )
}

function OrderStep({ draft, productsById, move }) {
  const groups = groupRoutine(draft, productsById)
  return (
    <div>
      <h2 className="font-semibold text-stone-900">Set the order</h2>
      <p className="mb-4 text-sm text-stone-500">Steps follow the usual thinnest-to-thickest order. Within a step, put what you apply first at the top.</p>
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.step}>
            <div className="mb-2 flex items-center gap-2"><StepIcon step={g.step} size="sm" /><span className="text-sm font-semibold text-stone-800">{getStep(g.step).label}</span></div>
            <div className="space-y-2">
              {g.items.map((item, idx) => (
                <Card key={item.productId} className="flex items-center gap-3 p-2.5 pl-3">
                  <span className="w-4 text-center text-xs font-semibold text-stone-400">{idx + 1}</span>
                  <ProductThumb product={item.product} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-stone-900">{item.product.name}</div>
                    <div className="truncate text-xs text-stone-500">{item.product.brand}</div>
                  </div>
                  {g.items.length > 1 && (
                    <div className="flex">
                      <Button variant="ghost" size="icon" disabled={idx === 0} onClick={() => move(item.productId, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" disabled={idx === g.items.length - 1} onClick={() => move(item.productId, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ReviewStep({ draft, productsById, notes, setNotes }) {
  const groups = groupRoutine(draft, productsById)
  const actives = routineActives(draft, productsById)
  let n = 0
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="text-xs font-medium uppercase tracking-wide text-stone-500">{TIME_OF_DAY.find((t) => t.id === draft.timeOfDay)?.label}</div>
        <h2 className="text-xl font-semibold text-stone-900">{draft.name}</h2>
        <p className="text-sm text-stone-500">{draft.items.length} products · {groups.length} steps · {actives.length} actives</p>
        <ol className="mt-4 space-y-2">
          {groups.flatMap((g) => g.items.map((item) => {
            n += 1
            return (
              <li key={item.productId} className="flex items-center gap-3">
                <span className="w-5 text-right text-sm font-semibold text-stone-400">{n}</span>
                <StepBadge step={g.step} className="w-28 justify-center" />
                <span className="min-w-0 truncate text-sm"><span className="font-medium text-stone-900">{item.product.name}</span> <span className="text-stone-500">· {item.product.brand}</span></span>
              </li>
            )
          }))}
        </ol>
      </Card>
      {actives.length > 0 && (
        <Card className="p-5">
          <h3 className="mb-2 text-sm font-semibold text-stone-900">Actives you’ll be using</h3>
          <div className="flex flex-wrap gap-1.5">{actives.map((a) => <ActiveChip key={a.name} name={a.name} count={a.products.length} />)}</div>
        </Card>
      )}
      <Card className="p-5">
        <Field label="Notes" hint="Optional — frequency, wait times, anything your esthetician should know.">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Retinol only Mon/Wed/Fri" />
        </Field>
      </Card>
    </div>
  )
}
