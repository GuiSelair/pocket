import { describe, expect, it } from 'vitest';

import {
  applyColorMatrix,
  buildColorMatrix,
  COLOR_FILTERS,
  NEUTRAL_COLOR,
  type ColorSettings,
} from './colorAdjustments';

function colorize(settings: Partial<ColorSettings>) {
  const pixels = new Uint8ClampedArray([200, 100, 50, 128]);
  applyColorMatrix(pixels, buildColorMatrix({ ...NEUTRAL_COLOR, ...settings }));
  return Array.from(pixels);
}

describe('color adjustments', () => {
  it('keeps the colors and transparency when nothing is changed', () => {
    expect(colorize({})).toEqual([200, 100, 50, 128]);
  });

  it('changes brightness, contrast and saturation', () => {
    expect(colorize({ brightness: 20 })).toEqual([240, 120, 60, 128]);
    expect(colorize({ brightness: -100 })).toEqual([0, 0, 0, 128]);
    expect(colorize({ contrast: -100 })).toEqual([128, 128, 128, 128]);
    const [red, green, blue] = colorize({ saturation: -100 });
    expect(red).toBe(green);
    expect(green).toBe(blue);
  });

  it('gives a different result for each ready filter', () => {
    const results = COLOR_FILTERS.map((filter) => colorize({ filter }).join());

    expect(new Set(results).size).toBe(COLOR_FILTERS.length);
  });

  it('turns black and white, warms and cools the image', () => {
    const [red, green, blue] = colorize({ filter: 'blackAndWhite' });
    expect([red, green]).toEqual([blue, blue]);
    expect(colorize({ filter: 'warm' })[0]).toBeGreaterThan(200);
    expect(colorize({ filter: 'cool' })[2]).toBeGreaterThan(50);
  });
});
