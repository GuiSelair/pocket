import { describe, expect, it } from 'vitest';

import { NEUTRAL_COLOR } from './colorAdjustments';
import { createDefaultCrop } from './cropGeometry';
import type { EditOperations } from './editImage';
import { listEditOperations } from './listEditOperations';

const size = { width: 100, height: 50 };

const untouched: EditOperations = {
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
  crop: createDefaultCrop(),
  color: NEUTRAL_COLOR,
  ...size,
};

describe('listEditOperations', () => {
  it('lists nothing for an untouched image', () => {
    expect(listEditOperations(untouched, size)).toEqual([]);
  });

  it('lists every applied operation in a fixed order', () => {
    const operations: EditOperations = {
      rotation: 90,
      flipHorizontal: false,
      flipVertical: true,
      crop: { x: 0, y: 0, width: 0.5, height: 1 },
      color: { ...NEUTRAL_COLOR, filter: 'sepia', contrast: 10 },
      width: 10,
      height: 10,
    };

    expect(listEditOperations(operations, size)).toEqual([
      'crop',
      'rotate',
      'flip',
      'resize',
      'filter',
      'adjust',
    ]);
  });
});
