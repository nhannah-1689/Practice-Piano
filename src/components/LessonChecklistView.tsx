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
            <p className={`truncate text-xs leading-tight ${theme.accent}`}>
              {item.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestReset}
            className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-medium ${theme.accent} transition-colors hover:bg-black/5 dark:hover:bg-white/10`}
          >
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-3">
        <ul className={`divide-y ${theme.cardBorder} overflow-hidden rounded-2xl border ${theme.cardBorder} ${theme.cardBg}`}>
          {subcategory.items.map((lesson) => {
            const checked = isItemChecked(item, lesson.title);
            return (
              <li key={lesson.id} className="flex items-stretch">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={`${checked ? 'Uncheck' : 'Check'} ${lesson.title}`}
                  onClick={() => onToggleLesson(lesson.title)}
                  className="group flex min-h-[52px] min-w-[52px] shrink-0 items-center justify-center"
                >
                  <span
                    className={`flex h-[26px] w-[26px] items-center justify-center rounded-full border transition-all duration-150 group-active:scale-95 ${
                      checked
                        ? `${theme.buttonBg} border-transparent`
                        : `${theme.cardBorder} bg-transparent`
                    }`}
                  >
                    {checked && (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.75] text-white" />
                      </motion.span>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDescription(lesson)}
                  className="flex min-h-[52px] flex-1 items-center py-3 pr-4 pl-1 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <span
                    className={`text-[15px] font-medium leading-snug transition-colors ${
                      checked
                        ? 'opacity-50 line-through text-[#18181B] dark:text-[#F4F5F7]'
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
