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
  {
    id: 'convert-image',
    category: 'image',
    engine: 'worker',
    status: 'ready',
    href: '/convert-image',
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

export function getRelatedImageTools<
  Tool extends {
    id: string;
    status: CatalogStatus;
    category: CatalogCategory;
    href: string;
  },
>(tools: readonly Tool[], currentToolId: string): Tool[] {
  return getReadyCatalogTools(tools).filter(
    (tool) => tool.category === 'image' && tool.id !== currentToolId,
  );
}

export function getHeaderCatalogTools<
  Tool extends {
    status: CatalogStatus;
    category: CatalogCategory;
    href: string;
  },
>(tools: readonly Tool[], pathname: string): Tool[] {
  const readyTools = getReadyCatalogTools(tools);
  const currentTool = readyTools.find((tool) => tool.href === pathname);
  if (!currentTool) return readyTools;
  return readyTools.filter((tool) => tool.category === currentTool.category);
}
