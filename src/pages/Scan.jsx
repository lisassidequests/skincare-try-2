import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, LoaderCircle, PencilLine, RotateCcw, ScanLine, Sparkles, TriangleAlert } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { analyzeImage, fileToDataUrl } from '../lib/mockAnalyze'
import ImageDropzone from '../components/ImageDropzone'
import ProductForm from '../components/ProductForm'
import ProductThumb from '../components/ProductThumb'
import RoutinePicker from '../components/RoutinePicker'
import { useToast } from '../components/Toast'
import { Button, Card, PageHeader, cx } from '../components/ui'

const confTone = (c) => (c >= 0.85 ? 'text-emerald-700 bg-emerald-50 ring-emerald-200' : c >= 0.7 ? 'text-sky-700 bg-sky-50 ring-sky-200' : 'text-amber-800 bg-amber-50 ring-amber-200')
const confLabel = (c) => (c >= 0.85 ? 'High confidence' : c >= 0.7 ? 'Good confidence' : 'Low confidence — please review')

export default function Scan() {
  const { addProduct } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const [phase, setPhase] = useState('pick') // pick | analyzing | review | error | saved
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [stage, setStage] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [simulateFail, setSimulateFail] = useState(false)
  const [saved, setSaved] = useState(null)
  const [picker, setPicker] = useState(false)

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const reset = () => { setPhase('pick'); setFile(null); setPreview(null); setResult(null); setSaved(null); setError('') }

  const analyze = async () => {
    setPhase('analyzing')
    try {
      const [res, imageUrl] = await Promise.all([
        analyzeImage(file, { fail: simulateFail, onStage: setStage }),
        fileToDataUrl(file),
      ])
      setResult({ ...res, imageUrl })
      setPhase('review')
    } catch (e) {
      setError(e.message)
      setPhase('error')
    }
  }

  const save = (values, action) => {
    const created = addProduct(values)
    setSaved(created)
    toast('Product added to your shelf')
    if (action === 'add-to-routine') setPicker(true)
    setPhase('saved')
  }

  const goManual = async () => {
    const imageUrl = file ? await fileToDataUrl(file) : null
    setResult({ name: '', brand: '', category: '', volume: '', description: '', actives: [], imageUrl, manual: true })
    setPhase('review')
  }

  return (
    <div className="animate-fade-in mx-auto max-w-xl">
      <PageHeader title="Scan a product" subtitle="We’ll read the label and fill in the details for you." />

      {phase === 'pick' && (
        <div className="space-y-4">
          <ImageDropzone preview={preview} onSelect={(f, url) => { setFile(f); setPreview(url) }} onClear={() => { setFile(null); setPreview(null) }} />
          {file && (
            <Button size="lg" className="w-full" onClick={analyze}><ScanLine className="h-5 w-5" /> Analyze photo</Button>
          )}
          <div className="flex items-center justify-between text-sm">
            <button onClick={goManual} className="font-medium text-brand-700 hover:underline">Enter details manually</button>
            <label className="flex items-center gap-2 text-xs text-stone-400" title="Prototype only: demo the error path">
              <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} className="accent-brand-600" />
              Simulate failed scan
            </label>
          </div>
          <Card className="p-4">
            <h3 className="mb-2 text-sm font-semibold text-stone-900">Tips for a good scan</h3>
            <ul className="space-y-1 text-sm text-stone-600">
              <li>• Shoot the front label in good light, without glare</li>
              <li>• One product per photo</li>
              <li>• Fill the frame — the brand and product name should be readable</li>
            </ul>
          </Card>
        </div>
      )}

      {phase === 'analyzing' && (
        <Card className="overflow-hidden">
          <div className="relative">
            <img src={preview} alt="" className="h-64 w-full object-cover opacity-80" />
            <div className="absolute inset-x-0 top-0 h-1 animate-[scan_1.6s_ease-in-out_infinite] bg-brand-400 shadow-[0_0_20px_4px] shadow-brand-400/60" />
          </div>
          <div className="flex items-center gap-3 p-5">
            <LoaderCircle className="h-5 w-5 animate-spin text-brand-600" />
            <div>
              <p className="font-medium text-stone-900">{stage || 'Analyzing…'}</p>
              <p className="text-xs text-stone-500">This usually takes a few seconds</p>
            </div>
          </div>
          <style>{'@keyframes scan{0%{transform:translateY(0)}50%{transform:translateY(250px)}100%{transform:translateY(0)}}'}</style>
        </Card>
      )}

      {phase === 'error' && (
        <Card className="p-6 text-center">
          <div className="mx-auto mb-3 w-fit rounded-2xl bg-amber-50 p-3 text-amber-600"><TriangleAlert className="h-6 w-6" /></div>
          <h2 className="font-semibold text-stone-900">Couldn’t identify this product</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">{error}</p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Button variant="secondary" onClick={reset}><RotateCcw className="h-4 w-4" /> Try another photo</Button>
            <Button onClick={goManual}><PencilLine className="h-4 w-4" /> Enter manually</Button>
          </div>
        </Card>
      )}

      {phase === 'review' && result && (
        <div className="space-y-4">
          {!result.manual ? (
            <Card className="flex items-center gap-4 p-4">
              <img src={result.imageUrl} alt="" className="h-16 w-16 rounded-xl object-cover ring-1 ring-stone-200" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-900"><Sparkles className="h-4 w-4 text-brand-600" /> We found a match</div>
                <p className="text-xs text-stone-500">Review the details below and fix anything we got wrong.</p>
                <ConfidenceBar value={result.confidence} />
              </div>
            </Card>
          ) : (
            <Card className="bg-stone-100/60 p-4 text-sm text-stone-600">Fill in the details below. Only name, brand and category are required.</Card>
          )}
          <Card className="p-5">
            <ProductForm
              key={result.name}
              initial={{ ...result, actives: result.actives.map((a) => (typeof a === 'string' ? a : a.ingredient)) }}
              fieldConfidence={result.fieldConfidence}
              activeConfidence={result.manual ? undefined : Object.fromEntries(result.actives.map((a) => [a.ingredient, a.confidence]))}
              onSubmit={save}
              onCancel={reset}
              submitLabel="Save to shelf"
              secondaryAction={{ label: 'Save & add to routine', action: 'add-to-routine' }}
            />
          </Card>
        </div>
      )}

      {phase === 'saved' && saved && (
        <Card className="p-6 text-center">
          <div className="mx-auto mb-3 w-fit rounded-2xl bg-emerald-50 p-3 text-emerald-600"><CircleCheck className="h-6 w-6" /></div>
          <h2 className="font-semibold text-stone-900">Added to your shelf</h2>
          <div className="mx-auto mt-4 flex max-w-sm items-center gap-3 rounded-2xl bg-stone-50 p-3 text-left">
            <ProductThumb product={saved} size="sm" />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{saved.name}</div>
              <div className="truncate text-xs text-stone-500">{saved.brand}</div>
            </div>
          </div>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Button onClick={() => setPicker(true)}>Add to a routine</Button>
            <Button variant="secondary" onClick={() => navigate(`/products/${saved.id}`)}>View product</Button>
            <Button variant="ghost" onClick={reset}>Scan another</Button>
          </div>
        </Card>
      )}

      <RoutinePicker open={picker} onClose={() => setPicker(false)} product={saved} onDone={(rid) => navigate(`/routines/${rid}`)} />
    </div>
  )
}

function ConfidenceBar({ value }) {
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
        <div className={cx('h-full rounded-full', value >= 0.85 ? 'bg-emerald-500' : value >= 0.7 ? 'bg-sky-500' : 'bg-amber-500')} style={{ width: `${value * 100}%` }} />
      </div>
      <span className={cx('rounded-full px-2 py-0.5 text-[11px] font-medium ring-1', confTone(value))}>{Math.round(value * 100)}% · {confLabel(value)}</span>
    </div>
  )
}
