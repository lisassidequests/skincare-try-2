import { Camera, ListOrdered, Package, Plus, Sparkles, FlaskConical, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Button, Card, Stat } from '../components/ui'
import RoutineCard from '../components/RoutineCard'
import { useToast } from '../components/Toast'

export default function Home() {
  const { products, routines, resetDemo } = useApp()
  const toast = useToast()
  const inRoutines = new Set(routines.flatMap((r) => r.items.map((i) => i.productId))).size
  const actives = new Set(products.flatMap((p) => p.actives.map((a) => a.toLowerCase()))).size
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const recent = [...routines].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3)

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <p className="text-sm text-stone-500">{greeting} ✨</p>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">What's on your shelf?</h1>
      </section>

      <Card className="relative overflow-hidden bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white ring-0">
        <Sparkles className="absolute -right-4 -top-4 h-28 w-28 text-white/10" />
        <h2 className="text-lg font-semibold">Snap a product, we’ll do the typing</h2>
        <p className="mt-1 max-w-sm text-sm text-white/80">Take a photo of any bottle or tube and we’ll pull out the name, brand and key actives.</p>
        <Button to="/scan" variant="secondary" className="mt-4"><Camera className="h-4 w-4" /> Scan a product</Button>
      </Card>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Products" value={products.length} icon={Package} />
        <Stat label="Routines" value={routines.length} icon={ListOrdered} />
        <Stat label="In a routine" value={inRoutines} icon={Plus} />
        <Stat label="Unique actives" value={actives} icon={FlaskConical} />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-stone-900">Your routines</h2>
          <Link to="/routines" className="text-sm font-medium text-brand-700 hover:underline">See all</Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {recent.map((r) => <RoutineCard key={r.id} routine={r} />)}
          <Link to="/routines/new" className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 text-sm font-medium text-stone-500 transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-700">
            <Plus className="h-5 w-5" /> New routine
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button to="/products" variant="secondary" size="lg"><Package className="h-4 w-4" /> Browse product library</Button>
        <Button to="/products/new" variant="secondary" size="lg"><Plus className="h-4 w-4" /> Add a product manually</Button>
      </section>

      <footer className="flex flex-col items-center gap-1 pt-4 text-center text-xs text-stone-400">
        <p>Prototype · data is stored in this browser only · image recognition is simulated</p>
        <button onClick={() => { resetDemo(); toast('Demo data restored', 'info') }} className="inline-flex items-center gap-1 hover:text-stone-600">
          <RotateCcw className="h-3 w-3" /> Reset demo data
        </button>
      </footer>
    </div>
  )
}
