import { createContext, useCallback, useContext, useState } from 'react'
import { CircleCheck, Info } from 'lucide-react'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const toast = useCallback((message, type = 'success') => {
    const id = Math.random()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600)
  }, [])
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} className="animate-fade-in flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2.5 text-sm text-white shadow-lg">
            {t.type === 'success' ? <CircleCheck className="h-4 w-4 text-emerald-400" /> : <Info className="h-4 w-4 text-sky-300" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
