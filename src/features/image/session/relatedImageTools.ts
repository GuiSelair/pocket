import {
  getReadyCatalogTools,
  type CatalogCategory,
  type CatalogStatus,
} from '@/tools/registry';

interface RelatedCatalogTool {
  id: string;
  category: CatalogCategory;
  status: CatalogStatus;
  href: string;
}

export function getRelatedImageTools<Tool extends RelatedCatalogTool>(
  currentHref: string,
  tools: readonly Tool[],
): Tool[] {
  return getReadyCatalogTools(tools).filter(
    (tool) => tool.category === 'image' && tool.href !== currentHref,
  );
}
