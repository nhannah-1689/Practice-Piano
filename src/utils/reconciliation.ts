import type { CategoryId, CurriculumData } from '../data/curriculum';
import type { PracticeItem } from './progress';

export function getLessonSlug(
  category: string,
  subcategory: string,
  title: string,
): string {
  return `${category.trim().toLowerCase()}::${subcategory.trim().toLowerCase()}::${title.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

export interface ReconciliationResult {
  newCurriculum: CurriculumData;
  newPracticeItems: PracticeItem[];
  summary: {
    preserved: number;
    added: number;
    removed: number;
  };
}

export function reconcileCurriculumAndItems(
  oldCurriculum: CurriculumData,
  newCurriculum: CurriculumData,
  existingItems: PracticeItem[],
): ReconciliationResult {
  const checkedSlugs = new Set<string>();
  for (const item of existingItems) {
    for (const [title, isChecked] of Object.entries(item.checkedTitles)) {
      if (isChecked) {
        let foundSlug = '';
        const catList = oldCurriculum[item.category] || [];
        for (const sub of catList) {
          const l = sub.items.find((lesson) => lesson.title === title);
          if (l) {
            foundSlug = getLessonSlug(item.category, sub.name, l.title);
            break;
          }
        }
        if (foundSlug) {
          checkedSlugs.add(foundSlug);
        } else {
          checkedSlugs.add(getLessonSlug(item.category, '', title));
        }
      }
    }
  }

  const oldSlugs = new Set<string>();
  const categories: CategoryId[] = ['Tech', 'Rep', 'Improv'];
  for (const cat of categories) {
    for (const sub of oldCurriculum[cat] || []) {
      for (const lesson of sub.items || []) {
        oldSlugs.add(getLessonSlug(cat, sub.name, lesson.title));
      }
    }
  }

  const newSlugs = new Set<string>();
  for (const cat of categories) {
    for (const sub of newCurriculum[cat] || []) {
      for (const lesson of sub.items || []) {
        newSlugs.add(getLessonSlug(cat, sub.name, lesson.title));
      }
    }
  }

  let preserved = 0;
  let added = 0;
  let removed = 0;

  for (const slug of newSlugs) {
    if (oldSlugs.has(slug)) {
      preserved++;
    } else {
      added++;
    }
  }
  for (const slug of oldSlugs) {
    if (!newSlugs.has(slug)) {
      removed++;
    }
  }

  const newPracticeItems: PracticeItem[] = existingItems.map((item) => {
    const newCheckedTitles: Record<string, boolean> = {};
    const catSubs = newCurriculum[item.category] || [];
    for (const sub of catSubs) {
      for (const lesson of sub.items) {
        const slug = getLessonSlug(item.category, sub.name, lesson.title);
        let wasChecked = checkedSlugs.has(slug);
        if (!wasChecked) {
          if (item.checkedTitles[lesson.title]) {
            wasChecked = true;
          }
        }
        if (wasChecked) {
          newCheckedTitles[lesson.title] = true;
        }
      }
    }
    return {
      ...item,
      checkedTitles: newCheckedTitles,
    };
  });

  return {
    newCurriculum,
    newPracticeItems,
    summary: {
      preserved,
      added,
      removed,
    },
  };
}
