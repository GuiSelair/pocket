'use client';

import { useCallback, useMemo, useState } from 'react';

import { getMessages, type Messages } from '@/i18n';
import { filterCatalogTools } from '@/tools/filterCatalog';
import {
  catalogTools,
  getActiveCatalogCategories,
  shouldShowCategoryFilters,
  type CatalogCategory,
  type CatalogTool,
} from '@/tools/registry';

export interface HomeScreenModel {
  copy: Messages;
  category: CatalogCategory | 'all';
  tools: CatalogTool[];
  categories: CatalogCategory[];
  showCategoryFilters: boolean;
  onCategoryChange: (category: CatalogCategory | 'all') => void;
}

export function useHomeScreen(): HomeScreenModel {
  const copy = getMessages();
  const [category, setCategory] = useState<CatalogCategory | 'all'>('all');
  const showCategoryFilters = shouldShowCategoryFilters(catalogTools);

  const categories = getActiveCatalogCategories(catalogTools);

  const onCategoryChange = useCallback(
    (nextCategory: CatalogCategory | 'all') => {
      setCategory(nextCategory);
    },
    [],
  );

  const tools = useMemo(
    () =>
      filterCatalogTools(catalogTools, '', category, (tool) => {
        const text = copy.home.catalog.tools[tool.id];
        return {
          title: text.title,
          description: text.description,
          category: copy.home.catalog.categories[tool.category],
          engine: '',
        };
      }),
    [category, copy],
  );

  return {
    copy,
    category,
    tools,
    categories,
    showCategoryFilters,
    onCategoryChange,
  };
}
