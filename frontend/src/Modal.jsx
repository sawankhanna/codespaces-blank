import { useEffect, useRef } from 'react';

export default function Modal({ open, onClose, title, children }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    // lock background scroll
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // focus first input in modal for accessibility
    const el = panelRef.current && panelRef.current.querySelector('input, textarea, select');
    if (el && typeof el.focus === 'function') el.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="absolute inset-0 bg-black/40 transition-opacity" onClick={onClose} />

      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 w-full max-w-md md:max-w-2xl rounded-xl bg-white p-4 md:p-6 shadow-lg transform transition-all duration-200"
      >
        <div className="flex items-start justify-between">
          <h3 id="modal-title" className="text-lg md:text-xl font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="ml-4 rounded-full bg-slate-100 px-2 py-1 text-sm hover:bg-slate-200">✕</button>
        </div>

        <div className="mt-4 max-h-[70vh] overflow-auto">{children}</div>
      </div>
    </div>
  );
}
