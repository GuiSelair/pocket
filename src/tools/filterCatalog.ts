import type { CatalogCategory, CatalogTool } from './registry';

export interface CatalogToolText {
  title: string;
  description: string;
  category: string;
  engine: string;
}

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function filterCatalogTools(
  tools: readonly CatalogTool[],
  query: string,
  category: CatalogCategory | 'all',
  getText: (tool: CatalogTool) => CatalogToolText,
): CatalogTool[] {
  const needle = normalizeSearch(query);

  return tools.filter((tool) => {
    if (category !== 'all' && tool.category !== category) return false;
    if (!needle) return true;

    const text = getText(tool);
    const haystack = normalizeSearch(
      [text.title, text.description, text.category, text.engine].join(' '),
    );
    return haystack.includes(needle);
  });
}
