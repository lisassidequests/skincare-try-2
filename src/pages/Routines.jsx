import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, Eye, ListOrdered, Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import RoutineCard from '../components/RoutineCard'
import { ConfirmDialog } from '../components/Modal'
import { useToast } from '../components/Toast'
import { Button, EmptyState, PageHeader, cx } from '../components/ui'
import { TIME_OF_DAY } from '../lib/steps'

export default function Routines() {
  const { routines, deleteRoutine, duplicateRoutine } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const [filter, setFilter] = useState('all')
  const [toDelete, setToDelete] = useState(null)
  const shown = routines.filter((r) => filter === 'all' || r.timeOfDay === filter)

  return (
    <div className="animate-fade-in">
      <PageHeader title="Routines" subtitle="Your step-by-step regimens" actions={<Button to="/routines/new" size="sm"><Plus className="h-4 w-4" /> New</Button>} />

      <div className="mb-4 flex gap-1 rounded-xl bg-stone-100 p-1 text-sm">
        {[{ id: 'all', label: 'All' }, ...TIME_OF_DAY].map((t) => (
          <button key={t.id} onClick={() => setFilter(t.id)} className={cx('flex-1 rounded-lg py-1.5 font-medium', filter === t.id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500')}>
            {t.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={ListOrdered} title={routines.length ? 'No routines here' : 'No routines yet'} action={<Button to="/routines/new"><Plus className="h-4 w-4" /> Build a routine</Button>}>
          Group your products into an ordered routine — cleanser first, sunscreen last.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {shown.map((r) => (
            <RoutineCard
              key={r.id} routine={r}
              actions={<>
                <Button variant="ghost" size="sm" to={`/routines/${r.id}`}><Eye className="h-4 w-4" /> View</Button>
                <Button variant="ghost" size="sm" to={`/routines/${r.id}/edit`}><Pencil className="h-4 w-4" /> Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => { const c = duplicateRoutine(r.id); toast('Routine duplicated'); navigate(`/routines/${c.id}/edit`) }}><Copy className="h-4 w-4" /> Copy</Button>
                <Button variant="danger-ghost" size="sm" className="ml-auto" onClick={() => setToDelete(r)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
              </>}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete} onClose={() => setToDelete(null)} title="Delete routine?"
        message={`“${toDelete?.name}” will be deleted. Your products stay in your library.`}
        onConfirm={() => { deleteRoutine(toDelete.id); toast('Routine deleted') }}
      />
    </div>
  )
}
