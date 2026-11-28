import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { CATEGORIES, type CategoryId } from '../data/curriculum';
import { getCategoryPlaceholder } from '../utils/progress';
import { getCategoryTheme } from '../utils/theme';

interface AddPracticeItemModalProps {
  open: boolean;
  initialCategory: CategoryId;
  onAdd: (category: CategoryId, name: string) => void;
  onClose: () => void;
}

export function AddPracticeItemModal({
  open,
  initialCategory,
  onAdd,
  onClose,
}: AddPracticeItemModalProps) {
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const theme = getCategoryTheme(category);

  useEffect(() => {
    if (open) {
      setCategory(initialCategory);
      setName('');
      setError('');
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [open, initialCategory]);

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
    if (!trimmed) {
      setError('Enter a name.');
      inputRef.current?.focus();
      return;
    }
    onAdd(category, trimmed);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-item-modal-title"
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
                id="add-item-modal-title"
                className={`text-base font-semibold ${theme.accent}`}
              >
                New Practice Item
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
              <div
                className={`grid grid-cols-3 gap-1 rounded-xl border ${theme.cardBorder} bg-black/5 p-1 dark:bg-black/20`}
                role="radiogroup"
                aria-label="Category"
              >
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCategory(cat)}
                      className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#18181B] text-white shadow-xs dark:bg-[#F4F5F7] dark:text-[#18181B]'
                          : 'text-[#71717A] hover:text-[#18181B] dark:text-[#94A3B8] dark:hover:text-[#F4F5F7]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="practice-item-name" className="sr-only">
                  Practice item name
                </label>
                <input
                  id="practice-item-name"
                  ref={inputRef}
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={getCategoryPlaceholder(category)}
                  className={`min-h-[48px] w-full rounded-xl border ${theme.cardBorder} bg-white px-3.5 text-[15px] text-[#18181B] placeholder-[#71717A] transition-colors focus:outline-none dark:bg-[#18181B] dark:text-[#F4F5F7] dark:placeholder-[#94A3B8]`}
                />
                {error && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}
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
                  Add
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
