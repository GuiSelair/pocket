export const catalogCategories = [
  'image',
  'pdf',
  'audio',
  'data',
  'video',
  'archive',
] as const;

export type CatalogCategory = (typeof catalogCategories)[number];

export type CatalogEngine = 'wasm' | 'worker';

export type CatalogStatus = 'ready' | 'soon';

export const catalogTools = [
  {
    id: 'compress-image',
    category: 'image',
    engine: 'worker',
    status: 'ready',
    href: '/compress-image',
  },
] as const;

export type CatalogTool = (typeof catalogTools)[number];

export type CatalogToolId = CatalogTool['id'];

interface CatalogCategorySource {
  category: CatalogCategory;
}

export function getActiveCatalogCategories(
  tools: readonly CatalogCategorySource[],
): CatalogCategory[] {
  const seen = new Set<CatalogCategory>();
  const categories: CatalogCategory[] = [];

  for (const tool of tools) {
    if (seen.has(tool.category)) continue;
    seen.add(tool.category);
    categories.push(tool.category);
  }

  return categories;
}

export function shouldShowCategoryFilters(
  tools: readonly CatalogCategorySource[],
): boolean {
  return getActiveCatalogCategories(tools).length > 1;
}

export function getReadyCatalogTools<Tool extends { status: CatalogStatus }>(
  tools: readonly Tool[],
): Tool[] {
  return tools.filter((tool) => tool.status === 'ready');
}
