import type { CategoryId } from '../data/curriculum';

export const CATEGORY_FULL_NAMES: Record<CategoryId, string> = {
  Tech: 'Technique',
  Rep: 'Repertoire',
  Improv: 'Improvisation',
};

export function getCategoryTheme(category: CategoryId) {
  switch (category) {
    case 'Tech':
      return {
        name: 'Technique',
        accent: 'text-[#0284C7] dark:text-[#60A5FA]',
        bgActive: 'bg-[#0284C7] text-white',
        border: 'border-[#BFDBFE] dark:border-[#27272A]',
        cardBorder: 'border-[#BFDBFE] dark:border-[#27272A]',
        bgLight: 'bg-[#F0F9FF]',
        bgDark: 'dark:bg-[#0F0F11]',
        cardBg: 'bg-[#F0F9FF]/60 dark:bg-[#18181B]',
        modalBg: 'bg-white dark:bg-[#121214]',
        tabActive: 'text-[#0284C7] dark:text-[#60A5FA]',
        indicator: 'bg-[#0284C7] dark:bg-[#60A5FA]',
        buttonBg: 'bg-[#0284C7] hover:bg-[#04659D] text-white',
        gradients: [
          'from-[#0284C7] to-[#04659D]',
          'from-[#04659D] to-[#06466C]',
          'from-[#1D4ED8] to-[#2563EB]',
          'from-[#06466C] to-[#081C30]',
          'from-[#60A5FA] to-[#0284C7]',
          'from-[#0284C7] to-[#06466C]',
        ],
      };
    case 'Rep':
      return {
        name: 'Repertoire',
        accent: 'text-[#E11D48] dark:text-[#FB7185]',
        bgActive: 'bg-[#E11D48] text-white',
        border: 'border-[#FECDD3] dark:border-[#27272A]',
        cardBorder: 'border-[#FECDD3] dark:border-[#27272A]',
        bgLight: 'bg-[#FFF1F2]',
        bgDark: 'dark:bg-[#0F0F11]',
        cardBg: 'bg-[#FFF1F2]/60 dark:bg-[#18181B]',
        modalBg: 'bg-white dark:bg-[#121214]',
        tabActive: 'text-[#E11D48] dark:text-[#FB7185]',
        indicator: 'bg-[#E11D48] dark:text-[#FB7185]',
        buttonBg: 'bg-[#E11D48] hover:bg-[#BE123C] text-white',
        gradients: [
          'from-[#E11D48] to-[#BE123C]',
          'from-[#BE123C] to-[#9F1239]',
          'from-[#F43F5E] to-[#E11D48]',
          'from-[#9F1239] to-[#7F1D1D]',
          'from-[#FB7185] to-[#E11D48]',
          'from-[#E11D48] to-[#7F1D1D]',
        ],
      };
    case 'Improv':
      return {
        name: 'Improvisation',
        accent: 'text-[#D97706] dark:text-[#FBBF24]',
        bgActive: 'bg-[#D97706] text-white',
        border: 'border-[#FEF3C7] dark:border-[#27272A]',
        cardBorder: 'border-[#FEF3C7] dark:border-[#27272A]',
        bgLight: 'bg-[#FFFBEB]',
        bgDark: 'dark:bg-[#0F0F11]',
        cardBg: 'bg-[#FFFBEB]/60 dark:bg-[#18181B]',
        modalBg: 'bg-white dark:bg-[#121214]',
        tabActive: 'text-[#D97706] dark:text-[#FBBF24]',
        indicator: 'bg-[#D97706] dark:text-[#FBBF24]',
        buttonBg: 'bg-[#D97706] hover:bg-[#B45309] text-white',
        gradients: [
          'from-[#D97706] to-[#B45309]',
          'from-[#B45309] to-[#92400E]',
          'from-[#F59E0B] to-[#D97706]',
          'from-[#92400E] to-[#78350F]',
          'from-[#FBBF24] to-[#D97706]',
          'from-[#D97706] to-[#78350F]',
        ],
      };
  }
}
