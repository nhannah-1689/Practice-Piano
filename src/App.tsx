/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Archive, LayoutGrid, Moon, Plus, Rows2, SlidersHorizontal, Sun } from 'lucide-react';
import {
  DEFAULT_CURRICULUM,
  type CategoryId,
  type CurriculumData,
  type LessonItemTemplate,
  type SubcategoryTemplate,
} from './data/curriculum';
import {
  resetPracticeItemProgress,
  resetSubcategoryProgress,
  toggleLessonChecked,
  type PracticeItem,
} from './utils/progress';
import { CATEGORY_FULL_NAMES } from './utils/theme';
import {
  initStoragePersistence,
  loadActiveTab,
  loadCsvUrl,
  loadCurriculum,
  loadPracticeItems,
  loadTheme,
  resetStoredCurriculum,
  saveActiveTab,
  saveCsvUrl,
  saveCurriculum,
  savePracticeItems,
  saveTheme,
  type ThemeMode,
} from './utils/storage';
import { BottomNav } from './components/BottomNav';
import { PracticeGrid } from './components/PracticeGrid';
import { SubcategoriesView } from './components/SubcategoriesView';
import { LessonChecklistView } from './components/LessonChecklistView';
import { AddPracticeItemModal } from './components/AddPracticeItemModal';
import { DescriptionModal } from './components/DescriptionModal';
import { SettingsModal } from './components/SettingsModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ArchiveModal } from './components/ArchiveModal';
import { EditItemModal } from './components/EditItemModal';
import { parseCurriculumFromCsv } from './utils/csv';

type RouteState =
  | { screen: 'home' }
  | { screen: 'subcategories'; itemId: string }
  | { screen: 'checklist'; itemId: string; subcategoryId: string };

type ConfirmAction =
  | { type: 'reset-item'; itemId: string; itemName: string }
  | { type: 'delete-item'; itemId: string; itemName: string }
  | {
      type: 'reset-subcategory';
      itemId: string;
      subcategory: SubcategoryTemplate;
    };

const TRANSITION = {
  duration: 0.19,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<CategoryId>(() => loadActiveTab());
  const [curriculum, setCurriculum] = useState<CurriculumData>(() =>
    loadCurriculum(),
  );
  const [csvUrl, setCsvUrl] = useState<string>(() => loadCsvUrl());
  const [practiceItems, setPracticeItems] = useState<PracticeItem[]>(() =>
    loadPracticeItems(),
  );

  const [route, setRoute] = useState<RouteState>({ screen: 'home' });
  const [navDirection, setNavDirection] = useState<1 | -1>(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [categoryLayouts, setCategoryLayouts] = useState<Record<CategoryId, 1 | 2>>(() => {
    try {
      const saved = localStorage.getItem('piano-practice:category-layouts');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { Tech: 2, Rep: 2, Improv: 1 };
  });

  useEffect(() => {
    try {
      localStorage.setItem('piano-practice:category-layouts', JSON.stringify(categoryLayouts));
    } catch {}
  }, [categoryLayouts]);

  const handleToggleLayout = () => {
    setCategoryLayouts((prev) => {
      const current = prev[activeTab] ?? (activeTab === 'Improv' ? 1 : 2);
      const next = current === 1 ? 2 : 1;
      return { ...prev, [activeTab]: next };
    });
  };
  const [selectedLesson, setSelectedLesson] =
    useState<LessonItemTemplate | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(
    null,
  );

  const handleUpdateItemName = (newName: string) => {
    if (!activeItem) return;
    setPracticeItems((prev) =>
      prev.map((item) =>
        item.id === activeItem.id ? { ...item, name: newName } : item,
      ),
    );
  };
  const [deletedToastItem, setDeletedToastItem] = useState<{
    item: PracticeItem;
    index: number;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const handleUndoDelete = () => {
    if (!deletedToastItem) return;
    setPracticeItems((prev) => {
      const updated = [...prev];
      updated.splice(deletedToastItem.index, 0, deletedToastItem.item);
      return updated;
    });
    setDeletedToastItem(null);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  };

  useEffect(() => {
    initStoragePersistence();
    if (!localStorage.getItem('piano-practice:curriculum')) {
      fetch('/assets/aistudio/Practice_Director_Master_Database_v12_ff50dcd2')
        .then((res) => {
          if (res.ok) return res.text();
          throw new Error('Failed to load master database');
        })
        .then((csvText) => {
          const parsed = parseCurriculumFromCsv(csvText);
          setCurriculum(parsed);
          saveCurriculum(parsed);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveActiveTab(activeTab);
  }, [activeTab]);

  useEffect(() => {
    savePracticeItems(practiceItems);
  }, [practiceItems]);

  const activeItem = useMemo(() => {
    if (route.screen === 'home') return null;
    return practiceItems.find((item) => item.id === route.itemId) ?? null;
  }, [practiceItems, route]);

  const activeSubcategories = useMemo(() => {
    if (!activeItem) return [];
    return curriculum[activeItem.category] ?? [];
  }, [activeItem, curriculum]);

  const activeSubcategory = useMemo(() => {
    if (route.screen !== 'checklist') return null;
    return (
      activeSubcategories.find((sub) => sub.id === route.subcategoryId) ?? null
    );
  }, [activeSubcategories, route]);

  const handleAddPracticeItem = (category: CategoryId, name: string) => {
    const newItem: PracticeItem = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      category,
      name,
      checkedTitles: {},
      createdAt: Date.now(),
    };
    setPracticeItems((prev) => [newItem, ...prev]);
    setActiveTab(category);
  };

  const handleToggleLesson = (itemId: string, lessonTitle: string) => {
    setPracticeItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? toggleLessonChecked(item, lessonTitle) : item,
      ),
    );
  };

  const handleConfirm = () => {
    if (!confirmAction) return;

    if (confirmAction.type === 'reset-item') {
      setPracticeItems((prev) =>
        prev.map((item) =>
          item.id === confirmAction.itemId
            ? resetPracticeItemProgress(item)
            : item,
        ),
      );
    } else if (confirmAction.type === 'delete-item') {
      const itemToDelete = practiceItems.find(
        (i) => i.id === confirmAction.itemId,
      );
      const itemIndex = practiceItems.findIndex(
        (i) => i.id === confirmAction.itemId,
      );
      if (itemToDelete) {
        setPracticeItems((prev) =>
          prev.filter((item) => item.id !== confirmAction.itemId),
        );
        setDeletedToastItem({
          item: itemToDelete,
          index: itemIndex >= 0 ? itemIndex : 0,
        });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => {
          setDeletedToastItem(null);
        }, 5000);
      }
      setNavDirection(-1);
      setRoute({ screen: 'home' });
    } else if (confirmAction.type === 'reset-subcategory') {
      setPracticeItems((prev) =>
        prev.map((item) =>
          item.id === confirmAction.itemId
            ? resetSubcategoryProgress(item, confirmAction.subcategory)
            : item,
        ),
      );
    }

    setConfirmAction(null);
  };

  const handleSyncCurriculum = (
    nextCurriculum: CurriculumData,
    normalizedUrl: string,
  ) => {
    setCurriculum(nextCurriculum);
    saveCurriculum(nextCurriculum);
    setCsvUrl(normalizedUrl);
    saveCsvUrl(normalizedUrl);
  };

  const handleRestoreDefault = () => {
    setCurriculum(DEFAULT_CURRICULUM);
    resetStoredCurriculum();
    setCsvUrl('');
    saveCsvUrl('');
  };

  const screenKey =
    route.screen === 'home'
      ? 'home'
      : route.screen === 'subcategories'
        ? `sub-${route.itemId}`
        : `chk-${route.itemId}-${route.subcategoryId}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-[#FAFAFA] text-[#18181B] transition-colors duration-200 dark:bg-[#0F0F11] dark:text-[#F4F4F5]">
        <AnimatePresence mode="popLayout" initial={false}>
          {route.screen === 'home' || !activeItem ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: navDirection === -1 ? -14 : 0 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={TRANSITION}
              className="min-h-screen pb-[76px]"
            >
              <header className="sticky top-0 z-20 border-b border-[#E4E4E7] bg-[#FAFAFA]/95 backdrop-blur-md dark:border-[#27272A] dark:bg-[#0F0F11]/95">
                <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between px-2 sm:px-4">
                  <button
                    type="button"
                    onClick={() => setSettingsModalOpen(true)}
                    aria-label="Curriculum settings"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5] dark:focus-visible:outline-[#F4F4F5]"
                  >
                    <SlidersHorizontal className="h-[19px] w-[19px]" />
                  </button>

                  <h1 className="text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                    {CATEGORY_FULL_NAMES[activeTab]}
                  </h1>

                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setArchiveModalOpen(true)}
                      aria-label="View archive"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F5F7] dark:focus-visible:outline-[#F4F5F7]"
                    >
                      <Archive className="h-[19px] w-[19px]" />
                    </button>

                    {(() => {
                      const currentLayout =
                        categoryLayouts[activeTab] ??
                        (activeTab === 'Improv' ? 1 : 2);
                      return (
                        <button
                          type="button"
                          onClick={handleToggleLayout}
                          aria-label={
                            currentLayout === 1
                              ? 'Switch to 2 cards per row'
                              : 'Switch to 1 card per row'
                          }
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F5F7] dark:focus-visible:outline-[#F4F5F7]"
                        >
                          {currentLayout === 1 ? (
                            <LayoutGrid className="h-[19px] w-[19px]" />
                          ) : (
                            <Rows2 className="h-[19px] w-[19px]" />
                          )}
                        </button>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() =>
                        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
                      }
                      aria-label={
                        theme === 'dark'
                          ? 'Switch to light mode'
                          : 'Switch to dark mode'
                      }
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5] dark:focus-visible:outline-[#F4F4F5]"
                    >
                      {theme === 'dark' ? (
                        <Sun className="h-[19px] w-[19px]" />
                      ) : (
                        <Moon className="h-[19px] w-[19px]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAddModalOpen(true)}
                      aria-label="Add practice item"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#18181B] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] dark:text-[#F4F4F5] dark:hover:bg-[#18181B] dark:focus-visible:outline-[#F4F4F5]"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </header>

              <main className="mx-auto max-w-4xl px-4 pt-4 pb-24 overflow-y-auto">
                <PracticeGrid
                  activeTab={activeTab}
                  items={practiceItems}
                  curriculum={curriculum}
                  columns={categoryLayouts[activeTab] ?? (activeTab === 'Improv' ? 1 : 2)}
                  onSelectItem={(item) => {
                    setNavDirection(1);
                    setRoute({ screen: 'subcategories', itemId: item.id });
                  }}
                  onDelete={(item) => {
                    setConfirmAction({
                      type: 'delete-item',
                      itemId: item.id,
                      itemName: item.name,
                    });
                  }}
                />
              </main>

              <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
            </motion.div>
          ) : route.screen === 'subcategories' || !activeSubcategory ? (
            <motion.div
              key={screenKey}
              initial={{ opacity: 0, x: navDirection === 1 ? 18 : -18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: navDirection === 1 ? -18 : 18 }}
              transition={TRANSITION}
            >
              <SubcategoriesView
                item={activeItem}
                subcategories={activeSubcategories}
                onBack={() => {
                  setNavDirection(-1);
                  setRoute({ screen: 'home' });
                }}
                onSelectSubcategory={(subcategory) => {
                  setNavDirection(1);
                  setRoute({
                    screen: 'checklist',
                    itemId: activeItem.id,
                    subcategoryId: subcategory.id,
                  });
                }}
                onRequestReset={() =>
                  setConfirmAction({
                    type: 'reset-item',
                    itemId: activeItem.id,
                    itemName: activeItem.name,
                  })
                }
                onRequestDelete={() =>
                  setConfirmAction({
                    type: 'delete-item',
                    itemId: activeItem.id,
                    itemName: activeItem.name,
                  })
                }
                onRequestEdit={() => setEditModalOpen(true)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={screenKey}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={TRANSITION}
            >
              <LessonChecklistView
                item={activeItem}
                subcategory={activeSubcategory}
                onBack={() => {
                  setNavDirection(-1);
                  setRoute({
                    screen: 'subcategories',
                    itemId: activeItem.id,
                  });
                }}
                onToggleLesson={(lessonTitle) =>
                  handleToggleLesson(activeItem.id, lessonTitle)
                }
                onOpenDescription={(lesson) => setSelectedLesson(lesson)}
                onRequestReset={() =>
                  setConfirmAction({
                    type: 'reset-subcategory',
                    itemId: activeItem.id,
                    subcategory: activeSubcategory,
                  })
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AddPracticeItemModal
          open={addModalOpen}
          initialCategory={activeTab}
          onAdd={handleAddPracticeItem}
          onClose={() => setAddModalOpen(false)}
        />

        <DescriptionModal
          lesson={selectedLesson}
          onClose={() => setSelectedLesson(null)}
        />

        <SettingsModal
          open={settingsModalOpen}
          activeCategory={activeTab}
          savedCsvUrl={csvUrl}
          curriculum={curriculum}
          practiceItems={practiceItems}
          onSyncReconciled={(newCurric, newItems, url) => {
            setCurriculum(newCurric);
            saveCurriculum(newCurric);
            setPracticeItems(newItems);
            savePracticeItems(newItems);
            setCsvUrl(url);
            saveCsvUrl(url);
          }}
          onRestoreDefault={handleRestoreDefault}
          onReloadState={() => {
            setTheme(loadTheme());
            setActiveTab(loadActiveTab());
            setCurriculum(loadCurriculum());
            setPracticeItems(loadPracticeItems());
            setCsvUrl(loadCsvUrl());
          }}
          onClose={() => setSettingsModalOpen(false)}
        />

        <ConfirmModal
          open={confirmAction !== null}
          title={
            confirmAction?.type === 'delete-item'
              ? `Delete "${confirmAction.itemName}"?`
              : confirmAction?.type === 'reset-item'
                ? `Reset "${confirmAction.itemName}"?`
                : confirmAction?.type === 'reset-subcategory'
                  ? `Reset "${confirmAction.subcategory.name}"?`
                  : ''
          }
          message={
            confirmAction?.type === 'delete-item'
              ? 'This removes the practice item and all recorded progress.'
              : confirmAction?.type === 'reset-item'
                ? 'This clears all checkmarks across every subcategory for this item.'
                : confirmAction?.type === 'reset-subcategory'
                  ? 'This clears all checkmarks in this subcategory.'
                  : ''
          }
          confirmLabel={
            confirmAction?.type === 'delete-item' ? 'Delete' : 'Reset'
          }
          destructive={confirmAction?.type === 'delete-item'}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />

        <ArchiveModal
          open={archiveModalOpen}
          activeCategory={activeTab}
          items={practiceItems}
          curriculum={curriculum}
          onSelectItem={(item) => {
            setNavDirection(1);
            setRoute({ screen: 'subcategories', itemId: item.id });
          }}
          onDelete={(item) => {
            setConfirmAction({
              type: 'delete-item',
              itemId: item.id,
              itemName: item.name,
            });
          }}
          onClose={() => setArchiveModalOpen(false)}
        />

        <EditItemModal
          open={editModalOpen}
          item={activeItem}
          onSave={handleUpdateItemName}
          onClose={() => setEditModalOpen(false)}
        />

        {deletedToastItem && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-[#BFDBFE] bg-[#081C30] px-4 py-3 text-white shadow-2xl dark:border-[#04659D]"
          >
            <span className="text-sm font-medium">
              Deleted &ldquo;{deletedToastItem.item.name}&rdquo;
            </span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="rounded-xl bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Undo
            </button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
