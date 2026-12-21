import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { seedProducts, seedRoutines } from '../data/seed'
import { uid } from '../lib/routine'

// Prototype persistence: everything lives in localStorage. Swap these
// functions for API calls (see PRD §6) when the backend lands.
const STORAGE_KEY = 'routine-shelf:v1'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore corrupt storage */ }
  return { products: seedProducts, routines: seedRoutines }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [data, setData] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (e) {
      console.warn('Could not save to localStorage (images may be too large)', e)
    }
  }, [data])

  const productsById = useMemo(() => Object.fromEntries(data.products.map((p) => [p.id, p])), [data.products])

  const addProduct = useCallback((product) => {
    const ts = new Date().toISOString()
    const created = { actives: [], ...product, id: uid('p'), createdAt: ts, updatedAt: ts }
    setData((d) => ({ ...d, products: [created, ...d.products] }))
    return created
  }, [])

  const updateProduct = useCallback((id, updates) => {
    setData((d) => ({
      ...d,
      products: d.products.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)),
    }))
  }, [])

  const deleteProduct = useCallback((id) => {
    setData((d) => ({
      products: d.products.filter((p) => p.id !== id),
      routines: d.routines.map((r) => ({ ...r, items: r.items.filter((i) => i.productId !== id) })),
    }))
  }, [])

  const saveRoutine = useCallback((routine) => {
    const ts = new Date().toISOString()
    if (routine.id) {
      setData((d) => ({ ...d, routines: d.routines.map((r) => (r.id === routine.id ? { ...r, ...routine, updatedAt: ts } : r)) }))
      return routine
    }
    const created = { ...routine, id: uid('r'), createdAt: ts, updatedAt: ts }
    setData((d) => ({ ...d, routines: [created, ...d.routines] }))
    return created
  }, [])

  const deleteRoutine = useCallback((id) => {
    setData((d) => ({ ...d, routines: d.routines.filter((r) => r.id !== id) }))
  }, [])

  const duplicateRoutine = useCallback((id) => {
    const src = data.routines.find((r) => r.id === id)
    if (!src) return null
    const ts = new Date().toISOString()
    const copy = { ...src, id: uid('r'), name: `${src.name} (copy)`, items: src.items.map((i) => ({ ...i })), createdAt: ts, updatedAt: ts }
    setData((d) => ({ ...d, routines: [copy, ...d.routines] }))
    return copy
  }, [data.routines])

  const addProductToRoutine = useCallback((routineId, productId, step) => {
    setData((d) => ({
      ...d,
      routines: d.routines.map((r) =>
        r.id === routineId && !r.items.some((i) => i.productId === productId)
          ? { ...r, items: [...r.items, { productId, step }], updatedAt: new Date().toISOString() }
          : r,
      ),
    }))
  }, [])

  const resetDemo = useCallback(() => setData({ products: seedProducts, routines: seedRoutines }), [])
  const clearAll = useCallback(() => setData({ products: [], routines: [] }), [])

  const value = {
    products: data.products,
    routines: data.routines,
    productsById,
    addProduct, updateProduct, deleteProduct,
    saveRoutine, deleteRoutine, duplicateRoutine, addProductToRoutine,
    resetDemo, clearAll,
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
