import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { House, Package, Camera, ListOrdered } from 'lucide-react'
import { cx } from './ui'

const NAV = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/scan', label: 'Scan', icon: Camera, primary: true },
  { to: '/routines', label: 'Routines', icon: ListOrdered },
]

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="no-print sticky top-0 z-30 border-b border-stone-200/70 bg-stone-50/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-stone-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">🧴</span>
            Routine Shelf
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(
                'flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-brand-50 text-brand-700' : 'text-stone-600 hover:bg-stone-100',
              )}>
                <Icon className="h-4 w-4" /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        <Outlet />
      </main>

      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map(({ to, label, icon: Icon, end, primary }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(
              'flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium',
              isActive ? 'text-brand-700' : 'text-stone-500',
            )}>
              {primary ? (
                <span className="-mt-5 mb-0.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/30">
                  <Icon className="h-5 w-5" />
                </span>
              ) : <Icon className="h-5 w-5" />}
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
