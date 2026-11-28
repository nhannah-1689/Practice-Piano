import { motion } from 'motion/react';
import { CATEGORIES, type CategoryId } from '../data/curriculum';
import { CATEGORY_FULL_NAMES, getCategoryTheme } from '../utils/theme';

interface BottomNavProps {
  activeTab: CategoryId;
  onSelectTab: (tab: CategoryId) => void;
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Practice categories"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E4E4E7] bg-[#FAFAFA]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-[#27272A] dark:bg-[#0F0F11]/95"
    >
      <div
        role="tablist"
        aria-label="Categories"
        className="mx-auto grid h-[56px] max-w-4xl grid-cols-3"
      >
        {CATEGORIES.map((tab) => {
          const isActive = activeTab === tab;
          const theme = getCategoryTheme(tab);
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab)}
              className={`relative flex h-full min-h-[44px] items-center justify-center text-sm tracking-tight transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                isActive
                  ? `font-semibold ${theme.tabActive}`
                  : 'font-medium text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F5F7]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeTabIndicator"
                  aria-hidden="true"
                  className={`absolute top-0 left-1/2 h-[2px] w-12 -translate-x-1/2 rounded-full ${theme.indicator}`}
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span>{CATEGORY_FULL_NAMES[tab]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
