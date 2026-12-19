import type { CatalogCategory, CatalogToolId } from '@/tools/registry';

export interface Messages {
  meta: {
    title: string;
    description: string;
  };
  skipToContent: string;
  header: {
    homeLabel: string;
  };
  home: {
    hero: {
      title: string;
      subtitle: string;
      description: string;
      viewTools: string;
      localBadge: string;
    };
    catalog: {
      eyebrow: string;
      title: string;
      searchLabel: string;
      searchPlaceholder: string;
      filtersLabel: string;
      empty: string;
      soon: string;
      open: string;
      categories: Record<CatalogCategory | 'all', string>;
      tools: Record<CatalogToolId, { title: string; description: string }>;
    };
  };
  internalFooter: {
    summary: string;
    github: string;
    githubLabel: string;
  };
}
