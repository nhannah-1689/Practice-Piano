import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { PracticeItem } from '../utils/progress';
import { getCategoryTheme } from '../utils/theme';

interface EditItemModalProps {
  open: boolean;
  item: PracticeItem | null;
  onSave: (newName: string) => void;
  onClose: () => void;
}

export function EditItemModal({
  open,
  item,
  onSave,
  onClose,
}: EditItemModalProps) {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const theme = getCategoryTheme(item ? item.category : 'Tech');

  useEffect(() => {
    if (open && item) {
      setName(item.name);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [open, item]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-item-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.19, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full max-w-sm rounded-2xl border ${theme.cardBorder} ${theme.modalBg} p-5 shadow-xl`}
          >
            <div className="flex items-center justify-between">
              <h2
                id="edit-item-modal-title"
                className={`text-base font-semibold ${theme.accent}`}
              >
                Edit Title
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className={`-mr-2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <input
                  ref={inputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`min-h-[48px] w-full rounded-xl border ${theme.cardBorder} bg-white px-3.5 text-[15px] text-[#18181B] transition-colors focus:outline-none dark:bg-[#18181B] dark:text-[#F4F5F7]`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className={`min-h-[44px] rounded-xl border ${theme.cardBorder} px-4 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`min-h-[44px] rounded-xl px-5 text-sm font-medium transition-colors ${theme.buttonBg}`}
                >
                  Save
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
