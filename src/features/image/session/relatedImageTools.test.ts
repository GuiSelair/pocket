import { describe, expect, it } from 'vitest';

import { catalogTools } from '@/tools/registry';

import { getRelatedImageTools } from './relatedImageTools';

describe('getRelatedImageTools', () => {
  it('lists other active image tools from the catalog', () => {
    const related = getRelatedImageTools('/edit-image', catalogTools);

    expect(related.every((tool) => tool.href !== '/edit-image')).toBe(true);
    expect(related.every((tool) => tool.category === 'image')).toBe(true);
    expect(related.map((tool) => tool.id)).toContain('compress-image');
    expect(related.map((tool) => tool.id)).not.toContain('edit-image');
  });

  it('does not invent routes that are missing from the catalog', () => {
    const related = getRelatedImageTools('/compress-image', [
      {
        id: 'compress-image',
        category: 'image',
        engine: 'worker',
        status: 'ready',
        href: '/compress-image',
      },
    ]);

    expect(related).toEqual([]);
  });
});
