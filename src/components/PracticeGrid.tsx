import { Trash2 } from 'lucide-react';
import type { CategoryId, CurriculumData } from '../data/curriculum';
import {
  getEmptyStateMessage,
  getPracticeItemProgress,
  isItemFinished,
  type PracticeItem,
} from '../utils/progress';
import { getCategoryTheme } from '../utils/theme';

interface PracticeGridProps {
  activeTab: CategoryId;
  items: PracticeItem[];
  curriculum: CurriculumData;
  columns: 1 | 2;
  onSelectItem: (item: PracticeItem) => void;
  onDelete: (item: PracticeItem) => void;
}

export function PracticeGrid({
  activeTab,
  items,
  curriculum,
  columns,
  onSelectItem,
  onDelete,
}: PracticeGridProps) {
  const filtered = items.filter(
    (item) => item.category === activeTab && !isItemFinished(item, curriculum),
  );
  const theme = getCategoryTheme(activeTab);

  if (filtered.length === 0) {
    return (
      <div className="flex min-h-[52vh] items-center justify-center px-6 text-center">
        <p className={`text-sm ${theme.accent}`}>
          {getEmptyStateMessage(activeTab, curriculum)}
        </p>
      </div>
    );
  }

  return (
    <div className="pb-28 overflow-y-auto">
      <div
        className={`grid gap-3.5 ${columns === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}
        style={{
          gridTemplateColumns: columns === 1 ? '1fr' : '1fr 1fr',
          gap: '14px',
        }}
        data-testid="practice-items-grid"
      >
        {filtered.map((item, index) => {
          const { percentage } = getPracticeItemProgress(item, curriculum);
          const gradient = theme.gradients[index % theme.gradients.length];

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectItem(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectItem(item);
                }
              }}
              className={`group relative flex h-[110px] w-full flex-col justify-between rounded-2xl bg-gradient-to-br ${gradient} p-3.5 text-left shadow-md transition-all duration-200 cursor-pointer hover:scale-[1.01] hover:shadow-lg active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white overflow-hidden`}
            >
              <div>
                <span className="line-clamp-2 text-base font-bold leading-snug tracking-tight text-white pr-2">
                  {item.name}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/20">
                  <div
                    className="h-full rounded-full bg-white transition-[width] duration-200"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item);
                  }}
                  aria-label={`Delete ${item.name}`}
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/20 text-white/80 transition-colors hover:bg-red-600 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
