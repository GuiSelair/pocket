import { describe, expect, it } from 'vitest';

import { getMessages } from '@/i18n';

import { filterCatalogTools } from './filterCatalog';
import {
  catalogTools,
  getActiveCatalogCategories,
  getHeaderCatalogTools,
  getReadyCatalogTools,
  shouldShowCategoryFilters,
} from './registry';

const copy = getMessages();

function textFor(tool: (typeof catalogTools)[number]) {
  const text = copy.home.catalog.tools[tool.id];
  return {
    title: text.title,
    description: text.description,
    category: copy.home.catalog.categories[tool.category],
    engine: '',
  };
}

describe('catalog registry', () => {
  it('lists the active image and PDF tools', () => {
    expect(catalogTools.map((tool) => tool.id)).toEqual([
      'compress-image',
      'convert-image',
      'edit-image',
      'merge-pdf',
      'compress-pdf',
    ]);
    expect(catalogTools[0]?.href).toBe('/compress-image');
    expect(catalogTools[1]?.href).toBe('/convert-image');
    expect(catalogTools[2]?.href).toBe('/edit-image');
    expect(catalogTools.every((tool) => tool.status === 'ready')).toBe(true);
  });

  it('exposes ready tools for shared navigation', () => {
    expect(getReadyCatalogTools(catalogTools).map((tool) => tool.id)).toEqual([
      'compress-image',
      'convert-image',
      'edit-image',
      'merge-pdf',
      'compress-pdf',
    ]);
  });

  it('keeps header tools in the same category as the current screen', () => {
    const tools = [
      {
        id: 'compress-image',
        category: 'image',
        status: 'ready',
        href: '/compress-image',
      },
      {
        id: 'convert-image',
        category: 'image',
        status: 'ready',
        href: '/convert-image',
      },
      {
        id: 'pdf-merge-split',
        category: 'pdf',
        status: 'ready',
        href: '/merge-pdf',
      },
      {
        id: 'audio-converter',
        category: 'audio',
        status: 'soon',
        href: '/convert-audio',
      },
    ] as const;

    expect(
      getHeaderCatalogTools(tools, '/compress-image').map((tool) => tool.id),
    ).toEqual(['compress-image', 'convert-image']);
    expect(
      getHeaderCatalogTools(tools, '/merge-pdf').map((tool) => tool.id),
    ).toEqual(['pdf-merge-split']);
  });

  it('hides category filters while only one category is active', () => {
    const imageTools = catalogTools.filter((tool) => tool.category === 'image');

    expect(getActiveCatalogCategories(imageTools)).toEqual(['image']);
    expect(shouldShowCategoryFilters(imageTools)).toBe(false);
  });

  it('shows category filters when more than one category is active', () => {
    const tools = [
      { id: 'compress-image', category: 'image' },
      { id: 'pdf-merge-split', category: 'pdf' },
    ] as const;

    expect(getActiveCatalogCategories(tools)).toEqual(['image', 'pdf']);
    expect(shouldShowCategoryFilters(tools)).toBe(true);
  });

  it('filters by category and accent-insensitive search', () => {
    expect(filterCatalogTools(catalogTools, '', 'all', textFor)).toHaveLength(
      5,
    );
    expect(
      filterCatalogTools(catalogTools, '', 'image', textFor).map(
        (tool) => tool.id,
      ),
    ).toEqual(['compress-image', 'convert-image', 'edit-image']);
    expect(
      filterCatalogTools(catalogTools, 'comprimir', 'all', textFor).map(
        (tool) => tool.id,
      ),
    ).toEqual(['compress-image', 'compress-pdf']);
    expect(
      filterCatalogTools(catalogTools, 'converter', 'all', textFor).map(
        (tool) => tool.id,
      ),
    ).toEqual(['convert-image']);
    expect(
      filterCatalogTools(catalogTools, 'editar', 'all', textFor).map(
        (tool) => tool.id,
      ),
    ).toEqual(['edit-image']);
    expect(filterCatalogTools(catalogTools, 'zzzz', 'all', textFor)).toEqual(
      [],
    );
  });
});
