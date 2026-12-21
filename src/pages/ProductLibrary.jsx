import { useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Camera, LayoutGrid, List, Package, Plus, Search, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { STEPS, stepIndex } from '../lib/steps'
import ProductCard from '../components/ProductCard'
import ProductThumb from '../components/ProductThumb'
import { Button, EmptyState, PageHeader, cx } from '../components/ui'

export default function ProductLibrary() {
  const { products } = useApp()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('routine-shelf:view') || 'grid')
  const [sort, setSort] = useState('recent')
  const category = params.get('category') || ''
  const inputRef = useRef(null)

  const setCategory = (c) => setParams(c ? { category: c } : {})
  const setViewPersist = (v) => { setView(v); localStorage.setItem('routine-shelf:view', v) }

  const presentCategories = useMemo(() => STEPS.filter((s) => products.some((p) => p.category === s.id)), [products])

  const q = query.trim().toLowerCase()
  const matches = (p) => !q || [p.name, p.brand, ...(p.actives || [])].some((f) => f?.toLowerCase().includes(q))
  const filtered = products
    .filter((p) => (!category || p.category === category) && matches(p))
    .sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name)
        : sort === 'brand' ? a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name)
          : sort === 'step' ? stepIndex(a.category) - stepIndex(b.category)
            : (b.createdAt || '').localeCompare(a.createdAt || ''))

  const suggestions = q ? products.filter(matches).slice(0, 5) : []

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Product library"
        subtitle={`${products.length} products on your shelf`}
        actions={<>
          <Button to="/scan" variant="secondary" size="sm" className="hidden sm:inline-flex"><Camera className="h-4 w-4" /> Scan</Button>
          <Button to="/products/new" size="sm"><Plus className="h-4 w-4" /> Add</Button>
        </>}
      />

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search by name, brand or active…"
          className="w-full rounded-2xl bg-white py-3 pl-10 pr-10 text-sm ring-1 ring-stone-200 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
        {query && (
          <button onClick={() => { setQuery(''); inputRef.current.focus() }} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
        {focused && suggestions.length > 0 && (
          <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-stone-200">
            {suggestions.map((p) => (
              <button key={p.id} onMouseDown={() => navigate(`/products/${p.id}`)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-stone-50">
                <ProductThumb product={p} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-stone-900">{p.name}</span>
                  <span className="block truncate text-xs text-stone-500">{p.brand}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <Chip active={!category} onClick={() => setCategory('')}>All</Chip>
        {presentCategories.map((s) => (
          <Chip key={s.id} active={category === s.id} onClick={() => setCategory(category === s.id ? '' : s.id)}>
            <s.icon className="h-3.5 w-3.5" /> {s.label}
          </Chip>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-stone-500">{filtered.length} {filtered.length === 1 ? 'result' : 'results'}</p>
        <div className="flex items-center gap-2">
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg bg-transparent py-1 text-sm text-stone-600 focus:outline-none">
            <option value="recent">Recently added</option>
            <option value="name">Name A–Z</option>
            <option value="brand">Brand</option>
            <option value="step">Routine step</option>
          </select>
          <div className="flex rounded-xl bg-stone-100 p-0.5">
            {[['grid', LayoutGrid], ['list', List]].map(([v, Icon]) => (
              <button key={v} onClick={() => setViewPersist(v)} aria-label={`${v} view`} className={cx('rounded-lg p-1.5', view === v ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500')}>
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        products.length === 0 ? (
          <EmptyState icon={Package} title="Your shelf is empty" action={<Button to="/scan"><Camera className="h-4 w-4" /> Scan your first product</Button>}>
            Add products by snapping a photo or entering details manually.
          </EmptyState>
        ) : (
          <EmptyState icon={Search} title="No matches" action={<Button variant="secondary" onClick={() => { setQuery(''); setCategory('') }}>Clear filters</Button>}>
            Nothing matches “{query}”{category ? ' in this category' : ''}. Try a different search, or add it as a new product.
          </EmptyState>
        )
      ) : (
        <div className={view === 'grid' ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-2'}>
          {filtered.map((p) => <ProductCard key={p.id} product={p} view={view} />)}
        </div>
      )}
    </div>
  )
}

function Chip({ active, children, ...props }) {
  return (
    <button
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition',
        active ? 'bg-stone-900 text-white ring-stone-900' : 'bg-white text-stone-600 ring-stone-200 hover:bg-stone-50',
      )}
      {...props}
    >
      {children}
    </button>
  )
}
