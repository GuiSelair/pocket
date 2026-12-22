import { afterEach, describe, expect, it, vi } from 'vitest';

import { NEUTRAL_COLOR } from './colorAdjustments';
import { createTestImageFile } from './createTestImageFile';
import { editImage } from './editImage';

function mockBitmap(width: number, height: number) {
  vi.spyOn(globalThis, 'createImageBitmap').mockResolvedValue({
    width,
    height,
    close() {},
  } as ImageBitmap);
}

describe('editImage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the original file when nothing was changed', async () => {
    mockBitmap(400, 200);
    const source = createTestImageFile('png', { size: 188000 });
    const result = await editImage({
      blob: source,
      operations: {
        rotation: 0,
        flipHorizontal: false,
        flipVertical: false,
        crop: { x: 0, y: 0, width: 1, height: 1 },
        width: 400,
        height: 200,
        color: NEUTRAL_COLOR,
      },
    });

    expect(result).toBe(source);
    expect(result.size).toBe(188000);
  });

  it('keeps the original format after a geometry edit', async () => {
    mockBitmap(400, 200);
    const result = await editImage({
      blob: createTestImageFile('png'),
      operations: {
        rotation: 0,
        flipHorizontal: false,
        flipVertical: false,
        crop: { x: 0, y: 0, width: 1, height: 1 },
        width: 400,
        height: 200,
        color: NEUTRAL_COLOR,
      },
    });

    expect(result.type).toBe('image/png');
  });

  it('swaps width and height when rotating 90 degrees', async () => {
    mockBitmap(400, 200);
    const canvasSizes: Array<{ width: number; height: number }> = [];
    const Original = globalThis.OffscreenCanvas;
    vi.stubGlobal(
      'OffscreenCanvas',
      class extends Original {
        constructor(width: number, height: number) {
          super(width, height);
          canvasSizes.push({ width, height });
        }
      },
    );

    await editImage({
      blob: createTestImageFile('jpeg'),
      operations: {
        rotation: 90,
        flipHorizontal: false,
        flipVertical: false,
        crop: { x: 0, y: 0, width: 1, height: 1 },
        width: 200,
        height: 400,
        color: NEUTRAL_COLOR,
      },
    });

    expect(canvasSizes.at(-1)).toEqual({ width: 200, height: 400 });
  });

  it('crops to the selected rectangle before resizing', async () => {
    mockBitmap(400, 200);
    const canvasSizes: Array<{ width: number; height: number }> = [];
    const Original = globalThis.OffscreenCanvas;
    vi.stubGlobal(
      'OffscreenCanvas',
      class extends Original {
        constructor(width: number, height: number) {
          super(width, height);
          canvasSizes.push({ width, height });
        }
      },
    );

    await editImage({
      blob: createTestImageFile('webp'),
      operations: {
        rotation: 0,
        flipHorizontal: true,
        flipVertical: true,
        crop: { x: 0.25, y: 0.25, width: 0.5, height: 0.5 },
        width: 100,
        height: 50,
        color: NEUTRAL_COLOR,
      },
    });

    expect(canvasSizes.at(-1)).toEqual({ width: 100, height: 50 });
  });

  it('bakes the selected colors into the file', async () => {
    mockBitmap(400, 200);
    const result = await editImage({
      blob: createTestImageFile('png'),
      operations: {
        rotation: 0,
        flipHorizontal: false,
        flipVertical: false,
        crop: { x: 0, y: 0, width: 1, height: 1 },
        width: 400,
        height: 200,
        color: { ...NEUTRAL_COLOR, filter: 'blackAndWhite' },
      },
    });

    const [red, green, blue] = new Uint8Array(await result.arrayBuffer());
    expect([red, green]).toEqual([blue, blue]);
  });
});
