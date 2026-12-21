import { useState } from 'react'
import { STEPS } from '../lib/steps'
import { fileToDataUrl } from '../lib/mockAnalyze'
import ActivesInput from './ActivesInput'
import ImageDropzone from './ImageDropzone'
import { Button, Field, Input, Select, Textarea, cx } from './ui'

const empty = { name: '', brand: '', category: '', volume: '', description: '', actives: [], imageUrl: null }

/**
 * Shared product form (manual entry, edit, and review-after-scan).
 * `fieldConfidence` / `activeConfidence` highlight low-confidence AI guesses.
 */
export default function ProductForm({ initial, onSubmit, onCancel, submitLabel = 'Save product', secondaryAction, fieldConfidence, activeConfidence, showImage = true }) {
  const [values, setValues] = useState({ ...empty, ...initial })
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e?.target ? e.target.value : e }))

  const validate = () => {
    const err = {}
    if (!values.name.trim()) err.name = 'Product name is required'
    if (!values.brand.trim()) err.brand = 'Brand is required'
    if (!values.category) err.category = 'Pick a category'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const submit = (action) => (e) => {
    e?.preventDefault()
    if (!validate()) return
    onSubmit({ ...values, name: values.name.trim(), brand: values.brand.trim() }, action)
  }

  const lowConf = (k) => fieldConfidence?.[k] != null && fieldConfidence[k] < 0.7
  const confHint = (k) => (fieldConfidence?.[k] != null ? `AI confidence ${Math.round(fieldConfidence[k] * 100)}%${lowConf(k) ? ' — please double-check' : ''}` : undefined)
  const confCls = (k) => cx(lowConf(k) && 'bg-amber-50/60')

  return (
    <form onSubmit={submit('save')} className="space-y-4" noValidate>
      {showImage && (
        <Field label="Photo" hint="Optional">
          <ImageDropzone
            compact
            preview={values.imageUrl}
            onSelect={async (file) => {
              setPending(true)
              const url = await fileToDataUrl(file)
              setValues((v) => ({ ...v, imageUrl: url }))
              setPending(false)
            }}
            onClear={() => setValues((v) => ({ ...v, imageUrl: null }))}
          />
        </Field>
      )}
      <Field label="Product name" required error={errors.name} hint={confHint('name')} htmlFor="name">
        <Input id="name" value={values.name} onChange={set('name')} error={errors.name} placeholder="e.g. Niacinamide 10% + Zinc 1%" className={confCls('name')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" required error={errors.brand} hint={confHint('brand')} htmlFor="brand">
          <Input id="brand" value={values.brand} onChange={set('brand')} error={errors.brand} placeholder="e.g. The Ordinary" className={confCls('brand')} />
        </Field>
        <Field label="Category" required error={errors.category} hint={confHint('category')} htmlFor="category">
          <Select id="category" value={values.category} onChange={set('category')} error={errors.category} className={confCls('category')}>
            <option value="">Select…</option>
            {STEPS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Volume" hint={confHint('volume') || 'e.g. 30ml, 1.7oz'} htmlFor="volume">
        <Input id="volume" value={values.volume} onChange={set('volume')} placeholder="30ml" className={confCls('volume')} />
      </Field>
      <Field label="Key actives" hint={activeConfidence ? 'Amber chips were detected with lower confidence.' : 'Press Enter after each one, or tap a suggestion.'}>
        <ActivesInput value={values.actives} onChange={set('actives')} confidence={activeConfidence} />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" value={values.description} onChange={set('description')} placeholder="What does it do? Any notes on how you use it?" />
      </Field>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
        {secondaryAction && <Button type="button" variant="secondary" onClick={submit(secondaryAction.action)}>{secondaryAction.label}</Button>}
        <Button type="submit" disabled={pending}>{submitLabel}</Button>
      </div>
    </form>
  )
}
