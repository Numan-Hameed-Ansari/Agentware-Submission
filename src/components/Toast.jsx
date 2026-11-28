import { useEffect } from 'react'

// Bottom toast with an optional Undo action. `onClose` must be a stable function.
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onClose, 6000)
    return () => clearTimeout(t)
  }, [toast, onClose])

  if (!toast) return null
  return (
    <div role="status" className="fixed bottom-4 left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 items-center gap-4 rounded-xl bg-slate px-4 py-3 text-sm text-white shadow-lg">
      <span>{toast.msg}</span>
      {toast.undo && <button className="font-semibold underline" onClick={() => { toast.undo(); onClose() }}>Undo</button>}
    </div>
  )
}
