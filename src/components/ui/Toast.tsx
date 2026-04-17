import React from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { Toast as ToastType } from '../../hooks/useToast';

interface ToastItemProps {
  toast: ToastType;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const styles = {
    success: {
      container: 'bg-white dark:bg-zinc-900 border-l-4 border-emerald-500',
      icon: <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />,
    },
    error: {
      container: 'bg-white dark:bg-zinc-900 border-l-4 border-red-500',
      icon: <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />,
    },
    info: {
      container: 'bg-white dark:bg-zinc-900 border-l-4 border-blue-500',
      icon: <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />,
    },
  };

  const style = styles[toast.type];

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 min-w-[300px] max-w-sm ${style.container}`}
    >
      {style.icon}
      <p className="text-sm text-zinc-800 dark:text-zinc-200 flex-1 leading-snug">{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors mt-0.5 flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}
