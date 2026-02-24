import { useEffect } from 'react'
import { Button } from './Button'

export function Modal({ isOpen, title, children, onClose, onConfirm, confirmText = 'Save', confirmDisabled }) {
  useEffect(() => {
    if (!isOpen) return

    const onEsc = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4">
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200">
            Close
          </button>
        </div>
        <div>{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          {onConfirm ? (
            <Button onClick={onConfirm} disabled={confirmDisabled}>
              {confirmText}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
