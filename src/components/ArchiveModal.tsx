import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArchiveRestore, Trash2, X } from 'lucide-react';
import type { CategoryId, CurriculumData } from '../data/curriculum';
import { isItemFinished, type PracticeItem } from '../utils/progress';
import { CATEGORY_FULL_NAMES, getCategoryTheme } from '../utils/theme';

interface ArchiveModalProps {
  open: boolean;
  activeCategory: CategoryId;
  items: PracticeItem[];
  curriculum: CurriculumData;
  onSelectItem: (item: PracticeItem) => void;
  onDelete: (item: PracticeItem) => void;
  onClose: () => void;
}

export function ArchiveModal({
  open,
  activeCategory,
  items,
  curriculum,
  onSelectItem,
  onDelete,
  onClose,
}: ArchiveModalProps) {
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

  const theme = getCategoryTheme(activeCategory);
  const archivedItems = items.filter(
    (item) => item.category === activeCategory && isItemFinished(item, curriculum)
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-modal-title"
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
            className={`relative z-10 w-full max-w-lg rounded-2xl border ${theme.cardBorder} ${theme.modalBg} p-5 shadow-xl max-h-[80vh] flex flex-col`}
          >
            <div className={`flex items-center justify-between pb-3 border-b ${theme.cardBorder}`}>
              <h2
                id="archive-modal-title"
                className={`text-base font-semibold ${theme.accent}`}
              >
                {CATEGORY_FULL_NAMES[activeCategory]} Archive ({archivedItems.length})
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close archive"
                className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
              {archivedItems.length === 0 ? (
                <div className={`py-12 text-center text-sm ${theme.accent}`}>
                  No archived {CATEGORY_FULL_NAMES[activeCategory]} items yet.
                </div>
              ) : (
                archivedItems.map((item) => {
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border ${theme.cardBorder} ${theme.cardBg} p-3.5 transition-colors`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectItem(item);
                        }}
                        className="min-w-0 flex-1 text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${theme.bgActive}`}>
                            {CATEGORY_FULL_NAMES[item.category]}
                          </span>
                        </div>
                        <h3 className="mt-1.5 truncate text-sm font-bold text-[#081C30] group-hover:text-[#0284C7] dark:text-[#F4F5F7] transition-colors">
                          {item.name}
                        </h3>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectItem(item);
                          }}
                          aria-label="View item"
                          className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${theme.buttonBg}`}
                        >
                          <ArchiveRestore className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          aria-label="Delete item"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600 transition-colors hover:bg-red-600 hover:text-white dark:bg-red-950/60 dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
