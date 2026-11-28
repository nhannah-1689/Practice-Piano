import type {
  CategoryId,
  CurriculumData,
  SubcategoryTemplate,
} from '../data/curriculum';

export function normalizeGoogleSheetCsvUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Enter a Google Sheet CSV URL.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('URL must start with http:// or https://');
  }

  // Convert standard Google Sheets edit/view links to CSV export URLs automatically
  if (
    parsed.hostname === 'docs.google.com' &&
    parsed.pathname.includes('/spreadsheets/d/') &&
    !parsed.pathname.includes('/spreadsheets/d/e/')
  ) {
    const match = parsed.pathname.match(/\/spreadsheets\/d\/([^/]+)/);
    if (match?.[1]) {
      const sheetId = match[1];
      const gid = parsed.searchParams.get('gid') ?? parsed.hash.match(/gid=(\d+)/)?.[1];
      const exportUrl = new URL(
        `https://docs.google.com/spreadsheets/d/${sheetId}/export`,
      );
      exportUrl.searchParams.set('format', 'csv');
      if (gid) {
        exportUrl.searchParams.set('gid', gid);
      }
      return exportUrl.toString();
    }
  }

  return parsed.toString();
}

export function parseCsvRows(csvText: string): string[][] {
  const text = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim().length > 0));
}

function normalizeCategory(raw: string): CategoryId | null {
  const value = raw.trim().toLowerCase();
  if (value === 'tech' || value === 'technique') return 'Tech';
  if (value === 'rep' || value === 'repertoire') return 'Rep';
  if (value === 'improv' || value === 'improvisation') return 'Improv';
  return null;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseCurriculumFromCsv(csvText: string): CurriculumData {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const tierIdx = headers.indexOf('tier');
  const catIdx = headers.indexOf('category');
  const subcatIdx = headers.indexOf('subcategory');
  const itemIdx =
    headers.indexOf('lesson item') !== -1
      ? headers.indexOf('lesson item')
      : headers.indexOf('item');
  const descIdx = headers.indexOf('description');
  const exIdx = headers.indexOf('example');

  const isMasterFormat = tierIdx !== -1 && subcatIdx === -1;

  if (!isMasterFormat && (catIdx === -1 || itemIdx === -1)) {
    throw new Error(
      'CSV headers must include Category, Subcategory, Item, and Description, or Tier, Category, Lesson Item, Description, Example.',
    );
  }

  const result: CurriculumData = {
    Tech: [],
    Rep: [],
    Improv: [],
  };

  const subcategoryMap: Record<CategoryId, Map<string, SubcategoryTemplate>> = {
    Tech: new Map(),
    Rep: new Map(),
    Improv: new Map(),
  };

  let importedCount = 0;

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex];

    let category: CategoryId | null = null;
    let subcategoryName = '';

    if (isMasterFormat) {
      const rawTier = row[tierIdx] ?? '';
      category = normalizeCategory(rawTier);
      subcategoryName = (row[catIdx] ?? '').trim();
    } else {
      const rawCategory = row[catIdx] ?? '';
      category = normalizeCategory(rawCategory);
      subcategoryName = (row[subcatIdx] ?? '').trim();
    }

    if (!category || !subcategoryName) {
      continue;
    }

    const itemTitle = itemIdx !== -1 ? (row[itemIdx] ?? '').trim() : '';
    let itemDescription =
      descIdx !== -1 ? (row[descIdx] ?? '').trim() : '';
    const itemExample = exIdx !== -1 ? (row[exIdx] ?? '').trim() : '';

    if (!itemTitle) {
      continue;
    }

    if (itemExample) {
      itemDescription = itemDescription
        ? `${itemDescription}\n\nExample: ${itemExample}`
        : `Example: ${itemExample}`;
    }

    let subcategory = subcategoryMap[category].get(subcategoryName);
    if (!subcategory) {
      subcategory = {
        id: `${category.toLowerCase()}-${slugify(subcategoryName) || subcategoryMap[category].size + 1}`,
        name: subcategoryName,
        items: [],
      };
      subcategoryMap[category].set(subcategoryName, subcategory);
      result[category].push(subcategory);
    }

    subcategory.items.push({
      id: `${subcategory.id}-${subcategory.items.length + 1}`,
      title: itemTitle,
      description: itemDescription,
    });
    importedCount += 1;
  }

  if (importedCount === 0) {
    throw new Error('No valid Tech, Rep, or Improv rows found in CSV.');
  }

  return result;
}
