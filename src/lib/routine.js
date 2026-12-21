import { stepIndex } from './steps'

/** Group a routine's items into ordered steps: [{ step, items: [{...item, product}] }] */
export function groupRoutine(routine, productsById) {
  const groups = new Map()
  for (const item of routine.items) {
    const product = productsById[item.productId]
    if (!product) continue
    if (!groups.has(item.step)) groups.set(item.step, [])
    groups.get(item.step).push({ ...item, product })
  }
  return [...groups.entries()]
    .sort(([a], [b]) => stepIndex(a) - stepIndex(b))
    .map(([step, items]) => ({ step, items }))
}

/** Flattened products in application order. */
export function orderedProducts(routine, productsById) {
  return groupRoutine(routine, productsById).flatMap((g) => g.items.map((i) => ({ ...i.product, step: g.step })))
}

/** Deduplicated actives with the products that contain them. */
export function routineActives(routine, productsById) {
  const map = new Map()
  for (const p of orderedProducts(routine, productsById)) {
    for (const a of p.actives || []) {
      const key = a.toLowerCase()
      if (!map.has(key)) map.set(key, { name: a, products: [] })
      map.get(key).products.push(p)
    }
  }
  return [...map.values()].sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name))
}

export function routineBrands(routine, productsById) {
  return [...new Set(orderedProducts(routine, productsById).map((p) => p.brand).filter(Boolean))]
}

export const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`

export const titleCase = (s = '') => s.replace(/\b\w/g, (c) => c.toUpperCase())
