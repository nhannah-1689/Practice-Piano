import type {
  CategoryId,
  CurriculumData,
  SubcategoryTemplate,
} from '../data/curriculum';

export interface PracticeItem {
  id: string;
  category: CategoryId;
  name: string;
  checkedTitles: Record<string, boolean>;
  createdAt: number;
}

export interface ProgressStats {
  completed: number;
  total: number;
  percentage: number;
}

export function normalizeItemKey(title: string): string {
  return title.trim();
}

export function isItemChecked(
  practiceItem: PracticeItem,
  itemTitle: string,
): boolean {
  return Boolean(practiceItem.checkedTitles[normalizeItemKey(itemTitle)]);
}

export function getSubcategoryProgress(
  practiceItem: PracticeItem,
  subcategory: SubcategoryTemplate,
): ProgressStats {
  const total = subcategory.items.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }

  let completed = 0;
  for (const lesson of subcategory.items) {
    if (isItemChecked(practiceItem, lesson.title)) {
      completed += 1;
    }
  }

  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
  };
}

export function getPracticeItemProgress(
  practiceItem: PracticeItem,
  curriculum: CurriculumData,
): ProgressStats {
  const subcategories = curriculum[practiceItem.category] ?? [];
  let completed = 0;
  let total = 0;

  for (const subcategory of subcategories) {
    const subStats = getSubcategoryProgress(practiceItem, subcategory);
    completed += subStats.completed;
    total += subStats.total;
  }

  return {
    completed,
    total,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function isItemFinished(
  practiceItem: PracticeItem,
  curriculum: CurriculumData,
): boolean {
  const { total, percentage } = getPracticeItemProgress(practiceItem, curriculum);
  return total > 0 && percentage === 100;
}

export function toggleLessonChecked(
  practiceItem: PracticeItem,
  itemTitle: string,
): PracticeItem {
  const key = normalizeItemKey(itemTitle);
  const nextChecked = { ...practiceItem.checkedTitles };
  if (nextChecked[key]) {
    delete nextChecked[key];
  } else {
    nextChecked[key] = true;
  }

  return {
    ...practiceItem,
    checkedTitles: nextChecked,
  };
}

export function resetPracticeItemProgress(
  practiceItem: PracticeItem,
): PracticeItem {
  return {
    ...practiceItem,
    checkedTitles: {},
  };
}

export function resetSubcategoryProgress(
  practiceItem: PracticeItem,
  subcategory: SubcategoryTemplate,
): PracticeItem {
  const nextChecked = { ...practiceItem.checkedTitles };
  for (const lesson of subcategory.items) {
    delete nextChecked[normalizeItemKey(lesson.title)];
  }

  return {
    ...practiceItem,
    checkedTitles: nextChecked,
  };
}

export function getCategoryPlaceholder(category: CategoryId): string {
  switch (category) {
    case 'Tech':
      return 'Enter key (e.g., F Major)';
    case 'Rep':
      return 'Enter tune (e.g., Amazing Grace)';
    case 'Improv':
      return 'Enter chord progression (e.g., ii–V–I)';
  }
}

export function getEmptyStateMessage(
  category: CategoryId,
  curriculum: CurriculumData,
): string {
  const hasCurriculum = (curriculum[category]?.length ?? 0) > 0;
  if (category === 'Improv' && !hasCurriculum) {
    return 'No Improv curriculum loaded yet.';
  }
  switch (category) {
    case 'Tech':
      return 'No Tech items yet. Tap + to add a key.';
    case 'Rep':
      return 'No Rep items yet. Tap + to add a tune.';
    case 'Improv':
      return 'No Improv items yet. Tap + to add a progression.';
  }
}
