import { describe, expect, it } from 'vitest';

import { createPageRefs, movePage, removePage } from './pageOrder';

const pages = [...createPageRefs('a', 2), ...createPageRefs('b', 2)];
const ids = (list: { id: string }[]) => list.map((page) => page.id);

describe('page order', () => {
  it('creates one reference per page of a file', () => {
    expect(createPageRefs('a', 2)).toEqual([
      { id: 'a:0', sourceId: 'a', pageIndex: 0 },
      { id: 'a:1', sourceId: 'a', pageIndex: 1 },
    ]);
  });

  it('moves a page between pages of another file', () => {
    expect(ids(movePage(pages, 'b:1', 'a:1'))).toEqual([
      'a:0',
      'b:1',
      'a:1',
      'b:0',
    ]);
    expect(ids(movePage(pages, 'a:0', 'b:0'))).toEqual([
      'a:1',
      'b:0',
      'a:0',
      'b:1',
    ]);
  });

  it('keeps the order for unknown pages', () => {
    expect(movePage(pages, 'x:0', 'a:0')).toEqual(pages);
    expect(movePage(pages, 'a:0', 'x:0')).toEqual(pages);
  });

  it('removes only the chosen page', () => {
    expect(ids(removePage(pages, 'a:1'))).toEqual(['a:0', 'b:0', 'b:1']);
  });
});
