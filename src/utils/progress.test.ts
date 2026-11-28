import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CURRICULUM } from '../data/curriculum';
import {
  getEmptyStateMessage,
  getPracticeItemProgress,
  getSubcategoryProgress,
  isItemChecked,
  resetPracticeItemProgress,
  resetSubcategoryProgress,
  toggleLessonChecked,
  type PracticeItem,
} from './progress';

function createSampleTechItem(): PracticeItem {
  return {
    id: 'item-1',
    category: 'Tech',
    name: 'F Major',
    checkedTitles: {},
    createdAt: 1000,
  };
}

test('toggleLessonChecked toggles check state and updates progress percentages', () => {
  let item = createSampleTechItem();
  const scaleSub = DEFAULT_CURRICULUM.Tech[0];

  assert.equal(getPracticeItemProgress(item, DEFAULT_CURRICULUM).percentage, 0);

  item = toggleLessonChecked(item, 'Linear');
  assert.equal(isItemChecked(item, 'Linear'), true);
  assert.deepEqual(getSubcategoryProgress(item, scaleSub), {
    completed: 1,
    total: 13,
    percentage: 8,
  });

  item = toggleLessonChecked(item, 'Contrary Motion');
  assert.deepEqual(getSubcategoryProgress(item, scaleSub), {
    completed: 2,
    total: 13,
    percentage: 15,
  });
  // 2 out of 39 total Tech items = 5%
  assert.deepEqual(getPracticeItemProgress(item, DEFAULT_CURRICULUM), {
    completed: 2,
    total: 39,
    percentage: 5,
  });

  // Toggling again unchecks
  item = toggleLessonChecked(item, 'Linear');
  assert.equal(isItemChecked(item, 'Linear'), false);
  assert.equal(getSubcategoryProgress(item, scaleSub).completed, 1);
});

test('resetSubcategoryProgress clears only the target subcategory items', () => {
  let item = createSampleTechItem();
  item = toggleLessonChecked(item, 'Linear');
  item = toggleLessonChecked(item, 'Standard Arpeggios');

  const scaleSub = DEFAULT_CURRICULUM.Tech[0];
  const arpSub = DEFAULT_CURRICULUM.Tech[1];

  item = resetSubcategoryProgress(item, scaleSub);
  assert.equal(isItemChecked(item, 'Linear'), false);
  assert.equal(isItemChecked(item, 'Standard Arpeggios'), true);
  assert.equal(getSubcategoryProgress(item, scaleSub).completed, 0);
  assert.equal(getSubcategoryProgress(item, arpSub).completed, 1);
});

test('resetPracticeItemProgress clears all checkmarks on the practice item', () => {
  let item = createSampleTechItem();
  item = toggleLessonChecked(item, 'Linear');
  item = toggleLessonChecked(item, 'Standard Arpeggios');

  item = resetPracticeItemProgress(item);
  assert.deepEqual(item.checkedTitles, {});
  assert.equal(getPracticeItemProgress(item, DEFAULT_CURRICULUM).percentage, 0);
});

test('getEmptyStateMessage handles Improv with and without curriculum', () => {
  assert.equal(
    getEmptyStateMessage('Improv', DEFAULT_CURRICULUM),
    'No Improv curriculum loaded yet.',
  );
  assert.equal(
    getEmptyStateMessage('Tech', DEFAULT_CURRICULUM),
    'No Tech items yet. Tap + to add a key.',
  );
});
