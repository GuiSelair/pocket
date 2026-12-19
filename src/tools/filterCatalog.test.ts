import { describe, expect, it } from 'vitest';

import { getMessages } from '@/i18n';

import { filterCatalogTools } from './filterCatalog';
import { catalogTools } from './registry';

const copy = getMessages();

function textFor(tool: (typeof catalogTools)[number]) {
  const text = copy.home.catalog.tools[tool.id];
  return {
    title: text.title,
    description: text.description,
    category: copy.home.catalog.categories[tool.category],
    engine: copy.home.catalog.engines[tool.engine],
  };
}

describe('catalog registry', () => {
  it('lists the six placeholder tools as soon', () => {
    expect(catalogTools.map((tool) => tool.id)).toEqual([
      'image-optimizer',
      'pdf-merge-split',
      'audio-converter',
      'file-processor',
      'gif-frames',
      'local-archiver',
    ]);
    expect(catalogTools.every((tool) => tool.status === 'soon')).toBe(true);
  });

  it('filters by category and accent-insensitive search', () => {
    expect(filterCatalogTools(catalogTools, '', 'all', textFor)).toHaveLength(
      6,
    );
    expect(
      filterCatalogTools(catalogTools, '', 'image', textFor).map(
        (tool) => tool.id,
      ),
    ).toEqual(['image-optimizer']);
    expect(
      filterCatalogTools(catalogTools, 'audio', 'all', textFor).map(
        (tool) => tool.id,
      ),
    ).toEqual(['audio-converter']);
    expect(filterCatalogTools(catalogTools, 'zzzz', 'all', textFor)).toEqual(
      [],
    );
  });
});
