import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

function pngSize(path: string) {
  const bytes = readFileSync(path);
  expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

describe('brand assets', () => {
  it('ships the transparent hero compact and emblem PNGs', () => {
    expect(pngSize('public/brand/pocket-hero-compact.png')).toEqual({
      width: 615,
      height: 804,
    });
    expect(pngSize('public/brand/pocket-emblem.png')).toEqual({
      width: 304,
      height: 541,
    });
  });

  it('ships a square favicon from the hero pocket without the old SVG', () => {
    expect(existsSync('src/app/icon.svg')).toBe(false);
    expect(existsSync('public/brand/pocket-logo.png')).toBe(true);
    const icon = pngSize('src/app/icon.png');
    expect(icon.width).toBe(icon.height);
    expect(icon.width).toBeGreaterThanOrEqual(180);
    expect(pngSize('public/brand/pocket-logo.png').width).toBeGreaterThan(0);
  });
});
