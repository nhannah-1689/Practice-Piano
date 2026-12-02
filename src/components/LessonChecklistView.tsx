import { ArrowLeft, Check } from 'lucide-react';
import { motion } from 'motion/react';
import type {
  LessonItemTemplate,
  SubcategoryTemplate,
} from '../data/curriculum';
import { isItemChecked, type PracticeItem } from '../utils/progress';
import { getCategoryTheme } from '../utils/theme';

interface LessonChecklistViewProps {
  item: PracticeItem;
  subcategory: SubcategoryTemplate;
  onBack: () => void;
  onToggleLesson: (lessonTitle: string) => void;
  onOpenDescription: (lesson: LessonItemTemplate) => void;
  onRequestReset: () => void;
}

export function LessonChecklistView({
  item,
  subcategory,
  onBack,
  onToggleLesson,
  onOpenDescription,
  onRequestReset,
}: LessonChecklistViewProps) {
  const theme = getCategoryTheme(item.category);

  return (
    <div className="min-h-screen pb-8">
      <header className={`sticky top-0 z-20 border-b ${theme.cardBorder} bg-white/95 backdrop-blur-md dark:bg-[#0F0F11]/95`}>
        <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between gap-2 px-2 sm:px-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to subcategories"
            className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl ${theme.accent} transition-colors hover:bg-black/5 dark:hover:bg-white/10`}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-[15px] font-semibold leading-tight text-[#18181B] dark:text-[#F4F5F7]">
              {subcategory.name}
            </h1>
            <p className={`truncate text-xs font-medium leading-tight ${theme.accent}`}>
              {item.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestReset}
            className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-semibold ${theme.accent} transition-colors hover:bg-black/5 dark:hover:bg-white/10`}
          >
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-4">
        <ul className={`divide-y divide-black/10 dark:divide-white/10 overflow-hidden rounded-2xl border ${theme.cardBorder} bg-white shadow-md dark:bg-[#18181B]`}>
          {subcategory.items.map((lesson) => {
            const checked = isItemChecked(item, lesson.title);
            return (
              <li key={lesson.id} className="flex items-stretch transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.03]">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={`${checked ? 'Uncheck' : 'Check'} ${lesson.title}`}
                  onClick={() => onToggleLesson(lesson.title)}
                  className="group flex min-h-[56px] min-w-[56px] shrink-0 items-center justify-center"
                >
                  <span
                    className={`flex h-[28px] w-[28px] items-center justify-center rounded-full border-2 transition-all duration-150 group-active:scale-95 ${
                      checked
                        ? `${theme.buttonBg} border-transparent shadow-sm`
                        : `border-stone-400 bg-white dark:border-stone-500 dark:bg-[#27272A] group-hover:border-stone-600 dark:group-hover:border-stone-300`
                    }`}
                  >
                    {checked && (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      >
                        <Check className="h-4 w-4 stroke-[3] text-white" />
                      </motion.span>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDescription(lesson)}
                  className="flex min-h-[56px] flex-1 items-center py-3.5 pr-4 pl-1 text-left"
                >
                  <span
                    className={`text-[15px] font-medium leading-snug transition-colors ${
                      checked
                        ? 'opacity-40 line-through text-[#18181B] dark:text-[#F4F5F7]'
                        : 'text-[#18181B] dark:text-[#F4F5F7]'
                    }`}
                  >
                    {lesson.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
