import { describe, expect, it } from 'vitest';

import {
  getTool,
  getToolByHref,
  getToolsByGroup,
  toolGroups,
  tools,
} from './index';

describe('tool registry', () => {
  it('reserves image, pdf and audio groups with no tools yet', () => {
    expect(toolGroups.map((group) => group.id)).toEqual([
      'image',
      'pdf',
      'audio',
    ]);
    expect(tools).toEqual([]);
    expect(getToolsByGroup('pdf')).toEqual([]);
    expect(getToolByHref('/')).toBeUndefined();
  });

  it('rejects an unknown tool id', () => {
    expect(() => getTool('missing')).toThrow('Unknown tool: missing');
  });
});
