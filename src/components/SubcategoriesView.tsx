import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MoreHorizontal } from 'lucide-react';
import type { SubcategoryTemplate } from '../data/curriculum';
import { getSubcategoryProgress, type PracticeItem } from '../utils/progress';
import { getCategoryTheme } from '../utils/theme';

interface SubcategoriesViewProps {
  item: PracticeItem;
  subcategories: SubcategoryTemplate[];
  onBack: () => void;
  onSelectSubcategory: (subcategory: SubcategoryTemplate) => void;
  onRequestReset: () => void;
  onRequestDelete: () => void;
  onRequestEdit: () => void;
}

export function SubcategoriesView({
  item,
  subcategories,
  onBack,
  onSelectSubcategory,
  onRequestReset,
  onRequestDelete,
  onRequestEdit,
}: SubcategoriesViewProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const theme = getCategoryTheme(item.category);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen pb-8">
      <header className={`sticky top-0 z-25 border-b ${theme.cardBorder} bg-white/95 backdrop-blur-md dark:bg-[#0F0F11]/95`}>
        <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between gap-3 px-2 sm:px-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to practice items"
            className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl ${theme.accent} transition-colors hover:bg-black/5 dark:hover:bg-white/10`}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <h1 className="min-w-0 flex-1 truncate text-center text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F5F7]">
            {item.name}
          </h1>

          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Item options"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl ${theme.accent} transition-colors hover:bg-black/5 dark:hover:bg-white/10`}
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className={`absolute right-0 mt-1 w-40 overflow-hidden rounded-xl border ${theme.cardBorder} bg-white py-1 shadow-xl dark:bg-[#18181B]`}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestEdit();
                  }}
                  className="flex min-h-[44px] w-full items-center px-3.5 text-left text-sm font-medium text-[#18181B] transition-colors hover:bg-black/5 dark:text-[#F4F5F7] dark:hover:bg-white/10"
                >
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestReset();
                  }}
                  className="flex min-h-[44px] w-full items-center px-3.5 text-left text-sm font-medium text-[#18181B] transition-colors hover:bg-black/5 dark:text-[#F4F5F7] dark:hover:bg-white/10"
                >
                  Reset
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestDelete();
                  }}
                  className="flex min-h-[44px] w-full items-center px-3.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-4">
        {subcategories.length === 0 ? (
          <div className="flex min-h-[50vh] items-center justify-center text-center">
            <p className={`text-sm font-medium ${theme.accent}`}>
              No {item.category} curriculum loaded yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {subcategories.map((subcategory) => {
              const { completed, total, percentage } = getSubcategoryProgress(
                item,
                subcategory,
              );
              return (
                <button
                  key={subcategory.id}
                  type="button"
                  onClick={() => onSelectSubcategory(subcategory)}
                  className={`w-full rounded-2xl border ${theme.cardBorder} bg-white p-4 text-left shadow-md transition-all hover:shadow-lg active:scale-[0.995] dark:bg-[#18181B]`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-semibold text-[#18181B] dark:text-[#F4F5F7]">
                      {subcategory.name}
                    </span>
                    <span className={`tabular-nums shrink-0 text-xs font-semibold ${theme.accent}`}>
                      {completed} / {total}
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                    <div
                      className={`h-full rounded-full ${theme.buttonBg} transition-[width] duration-200`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
