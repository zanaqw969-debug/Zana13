import { CheckCircle2, Info } from 'lucide-react';

export interface ToastState {
  message: string;
  tone?: 'success' | 'info';
}

export function ToastBanner({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;

  const isSuccess = (toast.tone ?? 'success') === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-in fixed bottom-20 left-1/2 z-[80] px-4 py-2.5 rounded-full glass-surface border border-[#6A1B9A]/25 dark:border-[#00F5D4]/40 bg-white/95 dark:bg-[#0E0C22]/95 shadow-2xl shadow-black/25 dark:shadow-[#00F5D4]/15 flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#12121A] dark:text-white whitespace-nowrap max-w-[92vw]"
    >
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#00F5D4] shrink-0" />
      ) : (
        <Info className="w-4 h-4 text-[#6A1B9A] dark:text-[#9D4EDD] shrink-0" />
      )}
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
