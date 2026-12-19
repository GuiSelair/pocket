import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { emblemIconSvg, emblemRows } from './emblemPixels';

describe('brand emblem', () => {
  it('keeps every pixel row the same width', () => {
    const width = emblemRows[0].length;
    expect(emblemRows.every((row) => row.length === width)).toBe(true);
  });

  it('ships a pink favicon without the Pocket wordmark', () => {
    const icon = readFileSync('src/app/icon.svg', 'utf8');

    expect(icon).toBe(emblemIconSvg);
    expect(icon).toContain('#FC3B7F');
    expect(icon).toContain('#FEF1CF');
    expect(icon).toContain('#0032A8');
    expect(icon).toContain('shape-rendering="crispEdges"');
    expect(icon).not.toMatch(/POCKET/i);
  });
});
