import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'

export const cx = (...c) => c.filter(Boolean).join(' ')

const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
  secondary: 'bg-white text-stone-800 ring-1 ring-stone-200 hover:bg-stone-50 shadow-sm',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'text-stone-600 hover:bg-stone-100',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
  'danger-ghost': 'text-red-600 hover:bg-red-50',
}
const sizes = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-base gap-2',
  icon: 'h-9 w-9',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', to, loading, className, children, disabled, ...props },
  ref,
) {
  const cls = cx(
    'inline-flex items-center justify-center rounded-xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap cursor-pointer',
    variants[variant], sizes[size], className,
  )
  const content = (
    <>
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
      {children}
    </>
  )
  if (to) return <Link ref={ref} to={to} className={cls} {...props}>{content}</Link>
  return <button ref={ref} className={cls} disabled={disabled || loading} {...props}>{content}</button>
})

export function Card({ className, children, as: As = 'div', ...props }) {
  return <As className={cx('rounded-2xl bg-white ring-1 ring-stone-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)]', className)} {...props}>{children}</As>
}

export function Badge({ className, children, tone = 'bg-stone-100 text-stone-700' }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', tone, className)}>{children}</span>
}

export function Field({ label, required, error, hint, children, htmlFor }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-stone-700">
          {label} {required && <span className="text-brand-600">*</span>}
        </label>
      )}
      {children}
      {error ? <p className="text-xs text-red-600">{error}</p> : hint ? <p className="text-xs text-stone-500">{hint}</p> : null}
    </div>
  )
}

const inputCls = (error) => cx(
  'w-full rounded-xl bg-white px-3 py-2.5 text-sm ring-1 placeholder:text-stone-400 focus:outline-none focus:ring-2',
  error ? 'ring-red-300 focus:ring-red-400' : 'ring-stone-200 focus:ring-brand-400',
)

export const Input = forwardRef(function Input({ error, className, ...props }, ref) {
  return <input ref={ref} className={cx(inputCls(error), className)} {...props} />
})
export function Textarea({ error, className, ...props }) {
  return <textarea className={cx(inputCls(error), 'min-h-20', className)} {...props} />
}
export function Select({ error, className, children, ...props }) {
  return <select className={cx(inputCls(error), 'appearance-none pr-8 bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27%2378716c%27%3E%3Cpath d=%27M5.5 7.5l4.5 4.5 4.5-4.5%27/%3E%3C/svg%3E")] bg-[length:1.1rem] bg-[right_0.6rem_center] bg-no-repeat', className)} {...props}>{children}</select>
}

export function PageHeader({ title, subtitle, back, actions }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        {back}
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && <div className="mb-3 rounded-2xl bg-brand-50 p-3 text-brand-600"><Icon className="h-6 w-6" /></div>}
      <h3 className="font-semibold text-stone-900">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-stone-500">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  )
}

export function Stat({ label, value, icon: Icon }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
        {Icon && <Icon className="h-3.5 w-3.5" />} {label}
      </div>
      <div className="mt-1 text-2xl font-semibold text-stone-900">{value}</div>
    </Card>
  )
}
