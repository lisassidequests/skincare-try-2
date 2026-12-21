import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Copy, Printer, Share2, TriangleAlert } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { orderedProducts } from '../lib/routine'
import { getStep, isStrongActive } from '../lib/steps'
import BackLink from '../components/BackLink'
import { timeLabel } from '../components/RoutineCard'
import { useToast } from '../components/Toast'
import { Button, cx } from '../components/ui'
import NotFound from './NotFound'

/** "Facial lady mode": a one-page, printable summary for an esthetician. */
export default function RoutineSummary() {
  const { id } = useParams()
  const { routines, productsById } = useApp()
  const toast = useToast()
  const [included, setIncluded] = useState(() => new Set([id]))
  const base = routines.find((r) => r.id === id)
  if (!base) return <div className="mx-auto max-w-2xl p-6"><NotFound what="routine" /></div>

  const chosen = routines.filter((r) => included.has(r.id))
  const sections = chosen.map((r) => ({ routine: r, products: orderedProducts(r, productsById) }))
  const all = sections.flatMap((s) => s.products)

  const activeMap = new Map()
  for (const p of all) for (const a of p.actives) {
    const k = a.toLowerCase()
    if (!activeMap.has(k)) activeMap.set(k, new Set())
    activeMap.get(k).add(p.name)
  }
  const actives = [...activeMap.entries()].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]))
  const strong = actives.filter(([a]) => isStrongActive(a))
  const brands = [...new Set(all.map((p) => p.brand))].sort()

  const asText = () => [
    'MY SKINCARE ROUTINE',
    ...sections.flatMap(({ routine, products }) => [
      '',
      `${routine.name} (${timeLabel[routine.timeOfDay]})`,
      ...products.map((p, i) => `${i + 1}. [${getStep(p.step).label}] ${p.brand} – ${p.name}${p.actives.length ? ` (${p.actives.join(', ')})` : ''}`),
      ...(routine.notes ? [`Notes: ${routine.notes}`] : []),
    ]),
    '',
    `All actives: ${actives.map(([a]) => a).join(', ') || '—'}`,
    ...(strong.length ? [`Potent actives: ${strong.map(([a]) => a).join(', ')}`] : []),
    `Brands: ${brands.join(', ')}`,
  ].join('\n')

  const copy = async () => {
    try { await navigator.clipboard.writeText(asText()); toast('Copied — paste it into a message') } catch { toast('Copy failed', 'info') }
  }
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'My skincare routine', text: asText() }) } catch { /* cancelled */ }
    } else copy()
  }
  const toggle = (rid) => setIncluded((s) => {
    const n = new Set(s)
    if (n.has(rid)) { if (n.size > 1) n.delete(rid) } else n.add(rid)
    return n
  })

  return (
    <div className="min-h-screen bg-stone-100 pb-10 print:bg-white">
      <div className="no-print mx-auto max-w-2xl px-4 pt-4">
        <BackLink to={`/routines/${id}`} label="Back to routine" />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-500">Include:</span>
          {routines.map((r) => (
            <button key={r.id} onClick={() => toggle(r.id)} className={cx('rounded-full px-3 py-1 text-xs font-medium ring-1', included.has(r.id) ? 'bg-stone-900 text-white ring-stone-900' : 'bg-white text-stone-600 ring-stone-200')}>
              {r.name}
            </button>
          ))}
        </div>
        <div className="mb-4 flex gap-2">
          <Button size="sm" onClick={share}><Share2 className="h-4 w-4" /> Share</Button>
          <Button size="sm" variant="secondary" onClick={copy}><Copy className="h-4 w-4" /> Copy as text</Button>
          <Button size="sm" variant="secondary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / PDF</Button>
        </div>
      </div>

      <article className="mx-auto max-w-2xl bg-white px-6 py-8 shadow-sm sm:rounded-3xl print:max-w-none print:shadow-none">
        <header className="border-b border-stone-200 pb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Skincare routine summary</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-900">{chosen.map((r) => r.name).join(' + ')}</h1>
          <p className="text-sm text-stone-500">{all.length} products · {actives.length} actives · prepared {new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        </header>

        {strong.length > 0 && (
          <div className="mt-5 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <h2 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-amber-900"><TriangleAlert className="h-4 w-4" /> Potent actives in use</h2>
            <ul className="text-sm text-amber-900">
              {strong.map(([a, ps]) => <li key={a}><span className="font-medium capitalize">{a}</span> — {[...ps].join(', ')}</li>)}
            </ul>
          </div>
        )}

        {sections.map(({ routine, products }) => (
          <section key={routine.id} className="mt-6 break-inside-avoid">
            <h2 className="mb-2 flex items-baseline gap-2 text-lg font-semibold text-stone-900">
              {routine.name} <span className="text-sm font-normal text-stone-500">{timeLabel[routine.timeOfDay]}</span>
            </h2>
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-stone-400">
                <tr><th className="w-8 py-1.5">#</th><th className="w-28 py-1.5">Step</th><th className="py-1.5">Product</th><th className="py-1.5">Key actives</th></tr>
              </thead>
              <tbody className="divide-y divide-stone-100 align-top">
                {products.map((p, i) => (
                  <tr key={p.id}>
                    <td className="py-2 font-semibold text-stone-400">{i + 1}</td>
                    <td className="py-2 text-stone-600">{getStep(p.step).label}</td>
                    <td className="py-2"><div className="font-medium text-stone-900">{p.name}</div><div className="text-xs text-stone-500">{p.brand}</div></td>
                    <td className="py-2 capitalize text-stone-600">{p.actives.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {routine.notes && <p className="mt-2 text-sm italic text-stone-500">Note: {routine.notes}</p>}
          </section>
        ))}

        <section className="mt-6 grid gap-6 border-t border-stone-200 pt-5 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-sm font-semibold text-stone-900">All actives (deduplicated)</h2>
            <ul className="columns-2 text-sm capitalize text-stone-700">
              {actives.map(([a, ps]) => <li key={a}>{a}{ps.size > 1 && <span className="text-stone-400"> ×{ps.size}</span>}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-stone-900">Brands</h2>
            <p className="text-sm text-stone-700">{brands.join(', ')}</p>
          </div>
        </section>
      </article>
    </div>
  )
}
