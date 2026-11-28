import {
  DEFAULT_CURRICULUM,
  type CategoryId,
  type CurriculumData,
} from '../data/curriculum';
import type { PracticeItem } from './progress';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEYS = {
  theme: 'piano-practice:theme',
  activeTab: 'piano-practice:active-tab',
  practiceItems: 'piano-practice:items',
  curriculum: 'piano-practice:curriculum',
  csvUrl: 'piano-practice:csv-url',
} as const;

// IndexedDB mirroring for browser data-loss protection
const DB_NAME = 'PianoPracticeDirectorDB';
const DB_VERSION = 1;
const STORE_NAME = 'appState';

export function initStoragePersistence(): void {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch {}
}

export async function openIndexedDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = () => resolve(null);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
    } catch {
      resolve(null);
    }
  });
}

export async function mirrorToIndexedDB(
  key: string,
  value: any,
): Promise<void> {
  try {
    const db = await openIndexedDB();
    if (!db) return;
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(
      {
        value,
        updatedAt: Date.now(),
      },
      key,
    );
  } catch {}
}

export async function getFromIndexedDB(
  key: string,
): Promise<{ value: any; updatedAt: number } | null> {
  try {
    const db = await openIndexedDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onerror = () => resolve(null);
      req.onsuccess = () => resolve(req.result || null);
    });
  } catch {
    return null;
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    mirrorToIndexedDB(STORAGE_KEYS.theme, theme);
  } catch {}
}

export function loadActiveTab(): CategoryId {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.activeTab);
    if (saved === 'Tech' || saved === 'Rep' || saved === 'Improv') {
      return saved;
    }
    return 'Tech';
  } catch {
    return 'Tech';
  }
}

export function saveActiveTab(tab: CategoryId): void {
  try {
    localStorage.setItem(STORAGE_KEYS.activeTab, tab);
    mirrorToIndexedDB(STORAGE_KEYS.activeTab, tab);
  } catch {}
}

export function loadPracticeItems(): PracticeItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.practiceItems);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PracticeItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        (item.category === 'Tech' ||
          item.category === 'Rep' ||
          item.category === 'Improv') &&
        typeof item.name === 'string' &&
        typeof item.checkedTitles === 'object' &&
        item.checkedTitles !== null,
    );
  } catch {
    return [];
  }
}

export function savePracticeItems(items: PracticeItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.practiceItems, JSON.stringify(items));
    mirrorToIndexedDB(STORAGE_KEYS.practiceItems, items);
  } catch {}
}

export function loadCurriculum(): CurriculumData {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.curriculum);
    if (!raw) return DEFAULT_CURRICULUM;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.Tech) &&
      Array.isArray(parsed.Rep) &&
      Array.isArray(parsed.Improv)
    ) {
      return parsed as CurriculumData;
    }
    return DEFAULT_CURRICULUM;
  } catch {
    return DEFAULT_CURRICULUM;
  }
}

export function saveCurriculum(curriculum: CurriculumData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.curriculum, JSON.stringify(curriculum));
    mirrorToIndexedDB(STORAGE_KEYS.curriculum, curriculum);
  } catch {}
}

export function resetStoredCurriculum(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.curriculum);
  } catch {}
}

export function loadCsvUrl(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.csvUrl) ?? '';
  } catch {
    return '';
  }
}

export function saveCsvUrl(url: string): void {
  try {
    if (!url.trim()) {
      localStorage.removeItem(STORAGE_KEYS.csvUrl);
    } else {
      localStorage.setItem(STORAGE_KEYS.csvUrl, url.trim());
      mirrorToIndexedDB(STORAGE_KEYS.csvUrl, url.trim());
    }
  } catch {}
}

export interface AppBackup {
  version: number;
  exportedAt: number;
  theme: ThemeMode;
  activeTab: CategoryId;
  practiceItems: PracticeItem[];
  curriculum: CurriculumData;
  csvUrl: string;
}

export function exportJsonBackup(): string {
  const backup: AppBackup = {
    version: 1,
    exportedAt: Date.now(),
    theme: loadTheme(),
    activeTab: loadActiveTab(),
    practiceItems: loadPracticeItems(),
    curriculum: loadCurriculum(),
    csvUrl: loadCsvUrl(),
  };
  return JSON.stringify(backup, null, 2);
}

export function importJsonBackup(jsonStr: string): boolean {
  try {
    const parsed = JSON.parse(jsonStr) as AppBackup;
    if (!parsed || typeof parsed !== 'object') return false;
    if (parsed.theme) saveTheme(parsed.theme);
    if (parsed.activeTab) saveActiveTab(parsed.activeTab);
    if (Array.isArray(parsed.practiceItems))
      savePracticeItems(parsed.practiceItems);
    if (parsed.curriculum) saveCurriculum(parsed.curriculum);
    if (typeof parsed.csvUrl === 'string') saveCsvUrl(parsed.csvUrl);
    return true;
  } catch {
    return false;
  }
}
