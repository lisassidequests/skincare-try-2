import { Link } from 'react-router-dom'
import { Moon, Sun, SunMoon, ChevronRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { groupRoutine, routineActives } from '../lib/routine'
import { StepIcon } from './StepBadge'
import { Card } from './ui'

export const timeIcon = { am: Sun, pm: Moon, any: SunMoon }
export const timeLabel = { am: 'Morning', pm: 'Evening', any: 'Anytime' }

export default function RoutineCard({ routine, actions }) {
  const { productsById } = useApp()
  const groups = groupRoutine(routine, productsById)
  const actives = routineActives(routine, productsById)
  const TimeIcon = timeIcon[routine.timeOfDay] || SunMoon
  const count = groups.reduce((n, g) => n + g.items.length, 0)
  return (
    <Card className="overflow-hidden">
      <Link to={`/routines/${routine.id}`} className="block p-4 transition hover:bg-stone-50/70">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <TimeIcon className="h-3.5 w-3.5" /> {timeLabel[routine.timeOfDay]}
            </div>
            <h3 className="mt-0.5 truncate text-lg font-semibold text-stone-900">{routine.name}</h3>
            <p className="text-sm text-stone-500">{count} products · {groups.length} steps · {actives.length} actives</p>
          </div>
          <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-stone-300" />
        </div>
        {groups.length > 0 && (
          <div className="mt-3 flex items-center">
            {groups.map((g, i) => (
              <div key={g.step} className="flex items-center">
                {i > 0 && <span className="h-px w-3 bg-stone-200" />}
                <StepIcon step={g.step} size="sm" />
              </div>
            ))}
          </div>
        )}
      </Link>
      {actions && <div className="flex items-center gap-1 border-t border-stone-100 px-2 py-1.5">{actions}</div>}
    </Card>
  )
}
