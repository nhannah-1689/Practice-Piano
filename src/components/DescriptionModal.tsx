import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { LessonItemTemplate } from '../data/curriculum';

interface DescriptionModalProps {
  lesson: LessonItemTemplate | null;
  onClose: () => void;
}

export function DescriptionModal({ lesson, onClose }: DescriptionModalProps) {
  useEffect(() => {
    if (!lesson) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lesson, onClose]);

  return (
    <AnimatePresence>
      {lesson && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lesson-description-title"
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
            className="relative z-10 w-full max-w-md rounded-2xl border border-stone-200 bg-[#FFFFFF] p-6 shadow-xl dark:border-stone-800 dark:bg-[#121214]"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="lesson-description-title"
                className="text-lg font-semibold leading-snug text-[#18181B] dark:text-[#F4F5F7]"
              >
                {lesson.title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close description"
                className="-mr-2 -mt-2 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-black/5 hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-[#F4F5F7] dark:focus-visible:outline-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-300">
              {lesson.description || 'No description provided.'}
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
