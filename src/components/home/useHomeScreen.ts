'use client';

import { useCallback, useMemo, useState, type ChangeEvent } from 'react';

import { getMessages, type Messages } from '@/i18n';
import { filterCatalogTools } from '@/tools/filterCatalog';
import {
  catalogTools,
  type CatalogCategory,
  type CatalogTool,
} from '@/tools/registry';

export interface HomeScreenModel {
  copy: Messages;
  query: string;
  category: CatalogCategory | 'all';
  tools: CatalogTool[];
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCategoryChange: (category: CatalogCategory | 'all') => void;
}

export function useHomeScreen(): HomeScreenModel {
  const copy = getMessages();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CatalogCategory | 'all'>('all');

  const onQueryChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  }, []);

  const onCategoryChange = useCallback(
    (nextCategory: CatalogCategory | 'all') => {
      setCategory(nextCategory);
    },
    [],
  );

  const tools = useMemo(
    () =>
      filterCatalogTools(catalogTools, query, category, (tool) => {
        const text = copy.home.catalog.tools[tool.id];
        return {
          title: text.title,
          description: text.description,
          category: copy.home.catalog.categories[tool.category],
          engine: copy.home.catalog.engines[tool.engine],
        };
      }),
    [category, copy, query],
  );

  return {
    copy,
    query,
    category,
    tools,
    onQueryChange,
    onCategoryChange,
  };
}
