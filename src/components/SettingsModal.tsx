import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Upload, X } from 'lucide-react';
import type { CategoryId, CurriculumData } from '../data/curriculum';
import {
  normalizeGoogleSheetCsvUrl,
  parseCurriculumFromCsv,
} from '../utils/csv';
import { getCategoryTheme } from '../utils/theme';
import { exportJsonBackup, importJsonBackup } from '../utils/storage';
import { reconcileCurriculumAndItems } from '../utils/reconciliation';
import type { PracticeItem } from '../utils/progress';

interface SettingsModalProps {
  open: boolean;
  activeCategory: CategoryId;
  savedCsvUrl: string;
  curriculum: CurriculumData;
  practiceItems: PracticeItem[];
  onSyncReconciled: (
    curriculum: CurriculumData,
    practiceItems: PracticeItem[],
    url: string,
    summary: { preserved: number; added: number; removed: number },
  ) => void;
  onRestoreDefault: () => void;
  onReloadState: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  activeCategory,
  savedCsvUrl,
  curriculum,
  practiceItems,
  onSyncReconciled,
  onRestoreDefault,
  onReloadState,
  onClose,
}: SettingsModalProps) {
  const [url, setUrl] = useState(savedCsvUrl);
  const [status, setStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message?: string;
    summary?: { preserved: number; added: number; removed: number };
  }>({ type: 'idle' });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const theme = getCategoryTheme(activeCategory);

  useEffect(() => {
    if (open) {
      setUrl(savedCsvUrl);
      setStatus({ type: 'idle' });
    }
  }, [open, savedCsvUrl]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleSync = async (e: FormEvent) => {
    e.preventDefault();
    let normalizedUrl: string;
    try {
      normalizedUrl = normalizeGoogleSheetCsvUrl(url);
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Invalid URL.',
      });
      return;
    }

    setStatus({ type: 'loading', message: 'Syncing & reconciling...' });
    try {
      const response = await fetch(normalizedUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const csvText = await response.text();
      const parsedNew = parseCurriculumFromCsv(csvText);

      const reconciled = reconcileCurriculumAndItems(
        curriculum,
        parsedNew,
        practiceItems,
      );

      onSyncReconciled(
        reconciled.newCurriculum,
        reconciled.newPracticeItems,
        normalizedUrl,
        reconciled.summary,
      );

      setStatus({
        type: 'success',
        message: 'Successfully synced and reconciled curriculum.',
        summary: reconciled.summary,
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err instanceof Error
            ? `Offline / Sync failed: ${err.message}`
            : 'Offline — using saved curriculum.',
      });
    }
  };

  const handleRestore = () => {
    onRestoreDefault();
    setUrl('');
    setStatus({ type: 'success', message: 'Default curriculum restored.' });
  };

  const handleExportJson = () => {
    const jsonStr = exportJsonBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `piano-practice-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(downloadUrl);
  };

  const handleImportJsonFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && importJsonBackup(content)) {
        onReloadState();
        setStatus({
          type: 'success',
          message: 'Backup imported successfully.',
        });
      } else {
        setStatus({
          type: 'error',
          message: 'Failed to import backup file.',
        });
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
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
            className={`relative z-10 w-full max-w-md rounded-2xl border ${theme.cardBorder} ${theme.modalBg} p-5 shadow-xl`}
          >
            <div className="flex items-center justify-between">
              <h2
                id="settings-modal-title"
                className={`text-base font-semibold ${theme.accent}`}
              >
                Curriculum & Data Backup
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className={`-mr-2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSync} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="csv-url-input"
                  className={`block text-xs font-medium ${theme.accent}`}
                >
                  Import / Sync Google Sheet CSV URL
                </label>
                <input
                  id="csv-url-input"
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (status.type !== 'idle') setStatus({ type: 'idle' });
                  }}
                  placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border ${theme.cardBorder} ${theme.cardBg} px-3.5 text-sm text-[#18181B] placeholder-stone-400 transition-colors focus:outline-none dark:text-[#F4F5F7]`}
                />
                <p className={`mt-1.5 text-xs opacity-80 ${theme.accent}`}>
                  Columns: Category, Subcategory, Item, Description
                </p>
              </div>

              {status.type !== 'idle' && status.message && (
                <div className="space-y-1">
                  <p
                    className={`text-xs font-medium ${
                      status.type === 'error'
                        ? 'text-red-600 dark:text-red-400'
                        : theme.accent
                    }`}
                  >
                    {status.message}
                  </p>
                  {status.summary && (
                    <p className={`text-xs font-semibold ${theme.accent}`}>
                      Preserved: {status.summary.preserved} · Added:{' '}
                      {status.summary.added} · Removed: {status.summary.removed}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border ${theme.cardBorder} px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
                  >
                    <Download className="h-4 w-4" />
                    Export Backup
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border ${theme.cardBorder} px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
                  >
                    <Upload className="h-4 w-4" />
                    Import Backup
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImportJsonFile}
                    className="hidden"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleRestore}
                    className={`min-h-[44px] rounded-xl border ${theme.cardBorder} px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${theme.accent}`}
                  >
                    Restore Default
                  </button>
                  <button
                    type="submit"
                    disabled={status.type === 'loading'}
                    className={`min-h-[44px] rounded-xl px-5 text-sm font-medium transition-colors disabled:opacity-50 ${theme.buttonBg}`}
                  >
                    {status.type === 'loading' ? 'Syncing...' : 'Sync URL'}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
