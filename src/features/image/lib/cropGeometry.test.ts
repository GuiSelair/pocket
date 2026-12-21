import { describe, expect, it } from 'vitest';

import {
  CROP_ASPECTS,
  createDefaultCrop,
  cropForAspect,
  flipCrop,
  moveCrop,
  resizeCrop,
  rotateCrop,
} from './cropGeometry';

describe('cropGeometry', () => {
  it('starts with a free crop covering the whole image', () => {
    expect(createDefaultCrop()).toEqual({
      x: 0,
      y: 0,
      width: 1,
      height: 1,
    });
  });

  it('lists the ready crop ratios', () => {
    expect(CROP_ASPECTS).toEqual(['1:1', '16:9', '4:3', '9:16', '4:5']);
  });

  it.each([
    ['1:1', 1],
    ['16:9', 16 / 9],
    ['4:3', 4 / 3],
    ['9:16', 9 / 16],
    ['4:5', 4 / 5],
  ] as const)('fits a centered %s crop inside the image', (aspect, ratio) => {
    const crop = cropForAspect(aspect, 400, 200);
    const pixelRatio = (crop.width * 400) / (crop.height * 200);

    expect(pixelRatio).toBeCloseTo(ratio, 5);
    expect(crop.x).toBeGreaterThanOrEqual(0);
    expect(crop.y).toBeGreaterThanOrEqual(0);
    expect(crop.x + crop.width).toBeLessThanOrEqual(1);
    expect(crop.y + crop.height).toBeLessThanOrEqual(1);
  });

  it('lets a free crop change to any proportion', () => {
    const next = resizeCrop(
      createDefaultCrop(),
      'se',
      -0.4,
      -0.1,
      'free',
      400,
      200,
    );

    expect(next.width).toBeCloseTo(0.6);
    expect(next.height).toBeCloseTo(0.9);
    expect(next.width / next.height).not.toBeCloseTo(1);
  });

  it('keeps the chosen ratio while resizing', () => {
    const start = cropForAspect('1:1', 400, 200);
    const next = resizeCrop(start, 'se', -0.1, -0.1, '1:1', 400, 200);
    const pixelRatio = (next.width * 400) / (next.height * 200);

    expect(pixelRatio).toBeCloseTo(1, 5);
  });

  it('moves the crop without leaving the image', () => {
    const moved = moveCrop(createDefaultCrop(), 0.4, 0.4);

    expect(moved).toEqual({ x: 0, y: 0, width: 1, height: 1 });
  });

  it('keeps a dragged crop in the same place after rotating or flipping', () => {
    const crop = { x: 0.1, y: 0.2, width: 0.4, height: 0.3 };

    expect(rotateCrop(crop, 'right')).toEqual({
      x: 0.5,
      y: 0.1,
      width: 0.3,
      height: 0.4,
    });
    expect(rotateCrop(crop, 'left')).toEqual({
      x: 0.2,
      y: 0.5,
      width: 0.3,
      height: 0.4,
    });
    expect(flipCrop(crop, 'horizontal')).toEqual({
      x: 0.5,
      y: 0.2,
      width: 0.4,
      height: 0.3,
    });
    expect(flipCrop(crop, 'vertical')).toEqual({
      x: 0.1,
      y: 0.5,
      width: 0.4,
      height: 0.3,
    });
  });
});
