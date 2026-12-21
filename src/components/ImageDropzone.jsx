import { useRef, useState } from 'react'
import { Camera, ImagePlus, Upload, X } from 'lucide-react'
import { Button, cx } from './ui'

const MAX_MB = 10

/** Drag & drop + camera + gallery picker. Calls onSelect(file, previewUrl). */
export default function ImageDropzone({ preview, onSelect, onClear, compact }) {
  const cameraRef = useRef(null)
  const galleryRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  const handle = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('That file isn’t an image. Try a JPG, PNG or HEIC photo.')
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image is larger than ${MAX_MB}MB.`)
    setError('')
    onSelect(file, URL.createObjectURL(file))
  }

  const inputs = (
    <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { handle(e.target.files[0]); e.target.value = '' }} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => { handle(e.target.files[0]); e.target.value = '' }} />
    </>
  )

  if (preview) {
    return (
      <div className="relative">
        {inputs}
        <img src={preview} alt="Selected product" className={cx('w-full rounded-2xl object-cover ring-1 ring-stone-200', compact ? 'h-40' : 'h-64')} />
        {onClear && (
          <button type="button" onClick={onClear} className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 shadow hover:bg-white" aria-label="Remove photo">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div>
      {inputs}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]) }}
        className={cx(
          'flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 text-center transition-colors',
          compact ? 'py-6' : 'py-10',
          dragging ? 'border-brand-400 bg-brand-50' : 'border-stone-300 bg-white',
        )}
      >
        <div className="mb-3 rounded-2xl bg-brand-50 p-3 text-brand-600"><Upload className="h-6 w-6" /></div>
        <p className="font-medium text-stone-900">Snap or drop a product photo</p>
        <p className="mt-1 text-sm text-stone-500">Make sure the label is visible. JPG, PNG or HEIC up to {MAX_MB}MB.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={() => cameraRef.current.click()}><Camera className="h-4 w-4" /> Take photo</Button>
          <Button type="button" variant="secondary" onClick={() => galleryRef.current.click()}><ImagePlus className="h-4 w-4" /> Choose from gallery</Button>
        </div>
        <p className="mt-3 hidden text-xs text-stone-400 md:block">…or drag an image file here</p>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}
