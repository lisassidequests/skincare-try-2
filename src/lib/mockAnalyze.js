import { mockCatalog } from '../data/seed'

/**
 * Mocked stand-in for POST /api/analyze (Claude vision call in the real app).
 * Picks a catalog entry based on the image so the same photo gives the same answer.
 * Pass { fail: true } to demo the failure → manual-entry fallback.
 */
export async function analyzeImage(file, { fail = false, onStage } = {}) {
  const stages = ['Uploading photo…', 'Reading the label…', 'Identifying actives…']
  for (const s of stages) {
    onStage?.(s)
    await new Promise((r) => setTimeout(r, 650))
  }
  if (fail) throw new Error("We couldn't read this label. Try a clearer, well-lit photo or enter the details manually.")

  const seed = [...(file?.name || 'x')].reduce((a, c) => a + c.charCodeAt(0), file?.size || 0)
  const item = mockCatalog[seed % mockCatalog.length]
  const rand = (n) => ((seed * 9301 + 49297 * (n + 1)) % 233280) / 233280
  const confidence = Math.round((0.62 + rand(0) * 0.33) * 100) / 100
  return {
    ...item,
    confidence,
    fieldConfidence: {
      name: Math.min(0.99, confidence + 0.05),
      brand: Math.min(0.99, confidence + 0.1),
      category: confidence,
      volume: Math.max(0.35, confidence - 0.25),
    },
    actives: item.actives.map((ingredient, i) => ({ ingredient, confidence: Math.round((0.55 + rand(i + 1) * 0.43) * 100) / 100 })),
  }
}

/** Downscale an image file to a small JPEG data URL so it fits in localStorage. */
export function fileToDataUrl(file, max = 480) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(reader.result)
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
