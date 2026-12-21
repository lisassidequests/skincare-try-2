import {
  Droplets, Sparkles, Waves, FlaskConical, Pipette, Eye, Sun, Leaf, Layers, ShieldCheck, Droplet,
} from 'lucide-react'

// Canonical application order. Routine steps are always displayed in this order.
export const STEPS = [
  { id: 'cleanser', label: 'Cleanser', icon: Droplets, tone: 'bg-sky-100 text-sky-700 ring-sky-200', dot: 'bg-sky-500' },
  { id: 'exfoliant', label: 'Exfoliant', icon: Sparkles, tone: 'bg-amber-100 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  { id: 'toner', label: 'Toner', icon: Waves, tone: 'bg-cyan-100 text-cyan-700 ring-cyan-200', dot: 'bg-cyan-500' },
  { id: 'essence', label: 'Essence', icon: Droplet, tone: 'bg-teal-100 text-teal-700 ring-teal-200', dot: 'bg-teal-500' },
  { id: 'treatment', label: 'Treatment', icon: FlaskConical, tone: 'bg-violet-100 text-violet-700 ring-violet-200', dot: 'bg-violet-500' },
  { id: 'serum', label: 'Serum', icon: Pipette, tone: 'bg-fuchsia-100 text-fuchsia-700 ring-fuchsia-200', dot: 'bg-fuchsia-500' },
  { id: 'eye-care', label: 'Eye care', icon: Eye, tone: 'bg-indigo-100 text-indigo-700 ring-indigo-200', dot: 'bg-indigo-500' },
  { id: 'moisturizer', label: 'Moisturizer', icon: Layers, tone: 'bg-rose-100 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
  { id: 'oil', label: 'Face oil', icon: Leaf, tone: 'bg-lime-100 text-lime-700 ring-lime-200', dot: 'bg-lime-500' },
  { id: 'sunscreen', label: 'Sunscreen', icon: Sun, tone: 'bg-yellow-100 text-yellow-700 ring-yellow-200', dot: 'bg-yellow-500' },
  { id: 'mask', label: 'Mask', icon: ShieldCheck, tone: 'bg-emerald-100 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
]

export const STEP_MAP = Object.fromEntries(STEPS.map((s) => [s.id, s]))
export const getStep = (id) => STEP_MAP[id] || { id, label: id || 'Other', icon: Layers, tone: 'bg-stone-100 text-stone-700 ring-stone-200', dot: 'bg-stone-400' }
export const stepIndex = (id) => {
  const i = STEPS.findIndex((s) => s.id === id)
  return i === -1 ? STEPS.length : i
}

export const TIME_OF_DAY = [
  { id: 'am', label: 'Morning' },
  { id: 'pm', label: 'Evening' },
  { id: 'any', label: 'Anytime' },
]

// Actives worth flagging to an esthetician (potentially irritating / interacting).
export const STRONG_ACTIVES = [
  'retinol', 'retinal', 'retinaldehyde', 'tretinoin', 'adapalene', 'salicylic acid', 'glycolic acid', 'lactic acid',
  'mandelic acid', 'azelaic acid', 'benzoyl peroxide', 'vitamin c', 'ascorbic acid', 'l-ascorbic acid', 'hydroquinone',
]
export const isStrongActive = (a) => STRONG_ACTIVES.includes(a.toLowerCase())

export const COMMON_ACTIVES = [
  'niacinamide', 'hyaluronic acid', 'ceramides', 'retinol', 'vitamin c', 'salicylic acid', 'glycolic acid', 'lactic acid',
  'azelaic acid', 'peptides', 'panthenol', 'centella asiatica', 'zinc oxide', 'squalane', 'glycerin', 'snail mucin',
  'allantoin', 'tranexamic acid', 'bakuchiol', 'urea', 'benzoyl peroxide', 'vitamin e',
]
