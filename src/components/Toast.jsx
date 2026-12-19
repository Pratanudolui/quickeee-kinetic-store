import React from 'react';
import { CheckCircle2, Undo2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 flex w-[92vw] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-xl border-2 border-ink bg-ink px-4 py-3 text-sm font-medium text-bone shadow-[4px_4px_0_0_#FF4D1C] animate-pop-in"
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-acid" />
        <span className="truncate">{toast.message}</span>
      </div>
      {toast.undoAction && (
        <button
          onClick={toast.undoAction}
          className="flex shrink-0 items-center gap-1 rounded-md bg-bone px-2.5 py-1 text-xs font-bold text-ink transition hover:bg-acid"
        >
          <Undo2 className="h-3.5 w-3.5" />
          Undo
        </button>
      )}
    </div>
  );
}
