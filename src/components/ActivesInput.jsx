import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { COMMON_ACTIVES } from '../lib/steps'
import { cx } from './ui'

/** Chip-style input for actives. `confidence` (optional) maps active → 0..1 to show AI certainty. */
export default function ActivesInput({ value, onChange, confidence }) {
  const [text, setText] = useState('')
  const add = (a) => {
    const v = a.trim().toLowerCase()
    if (v && !value.includes(v)) onChange([...value, v])
    setText('')
  }
  const suggestions = COMMON_ACTIVES.filter((a) => !value.includes(a) && (!text || a.includes(text.toLowerCase()))).slice(0, 6)

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-2 ring-1 ring-stone-200 focus-within:ring-2 focus-within:ring-brand-400">
        {value.map((a) => {
          const c = confidence?.[a]
          return (
            <span key={a} className={cx(
              'inline-flex items-center gap-1 rounded-full py-1 pl-2.5 pr-1 text-xs font-medium capitalize',
              c != null && c < 0.7 ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200' : 'bg-brand-50 text-brand-800',
            )}>
              {a}
              {c != null && <span className="text-[10px] font-normal opacity-70">{Math.round(c * 100)}%</span>}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== a))} className="rounded-full p-0.5 hover:bg-black/5" aria-label={`Remove ${a}`}>
                <X className="h-3 w-3" />
              </button>
            </span>
          )
        })}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text) }
            if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1))
          }}
          placeholder={value.length ? 'Add another…' : 'Type an active and press Enter'}
          className="min-w-32 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-stone-400"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="inline-flex items-center gap-1 rounded-full border border-dashed border-stone-300 px-2 py-0.5 text-xs text-stone-600 hover:border-brand-300 hover:text-brand-700">
              <Plus className="h-3 w-3" /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
