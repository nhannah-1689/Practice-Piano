import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.19, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-sm rounded-2xl border border-[#BFDBFE] bg-[#FFFFFF] p-5 shadow-xl dark:border-[#04659D]/50 dark:bg-[#081C30]"
          >
            <h2
              id="confirm-modal-title"
              className="text-base font-semibold text-[#081C30] dark:text-[#F4F5F7]"
            >
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#04659D] dark:text-[#93C5FD]">
              {message}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] rounded-xl border border-[#BFDBFE] px-4 text-sm font-medium text-[#04659D] transition-colors hover:bg-[#E0F2FE] hover:text-[#081C30] dark:border-[#04659D]/50 dark:text-[#93C5FD] dark:hover:bg-[#06466C] dark:hover:text-[#F4F5F7]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`min-h-[44px] rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  destructive
                    ? 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-500'
                    : 'bg-[#0284C7] text-[#FAFAFA] hover:bg-[#1D4ED8] focus-visible:outline-[#0284C7] dark:bg-[#0284C7] dark:text-[#FAFAFA] dark:hover:bg-[#1D4ED8]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
