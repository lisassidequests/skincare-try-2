import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'

export default function BackLink({ to, label = 'Back' }) {
  const navigate = useNavigate()
  const cls = 'mb-2 -ml-1 inline-flex items-center gap-0.5 text-sm font-medium text-stone-500 hover:text-stone-800'
  if (to) return <Link to={to} className={cls}><ChevronLeft className="h-4 w-4" />{label}</Link>
  return <button type="button" onClick={() => navigate(-1)} className={cls}><ChevronLeft className="h-4 w-4" />{label}</button>
}
