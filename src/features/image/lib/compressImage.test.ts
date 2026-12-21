import { describe, expect, it } from 'vitest';

import { compressImage } from './compressImage';
import { createTestImageFile } from './createTestImageFile';

describe('compressImage', () => {
  it('keeps the original JPG, PNG or WebP format', async () => {
    const jpeg = await compressImage({
      blob: createTestImageFile('jpeg'),
      quality: 80,
    });
    const png = await compressImage({
      blob: createTestImageFile('png'),
      quality: 80,
    });
    const webp = await compressImage({
      blob: createTestImageFile('webp'),
      quality: 80,
    });

    expect(jpeg.type).toBe('image/jpeg');
    expect(png.type).toBe('image/png');
    expect(webp.type).toBe('image/webp');
  });

  it('uses a lower quality to produce a lighter result', async () => {
    const source = createTestImageFile('jpeg', { size: 2000 });
    const lighter = await compressImage({ blob: source, quality: 40 });
    const heavier = await compressImage({ blob: source, quality: 95 });

    expect(lighter.size).toBeLessThan(heavier.size);
  });

  it('rejects quality outside 10 to 100', async () => {
    const source = createTestImageFile('jpeg');

    await expect(compressImage({ blob: source, quality: 9 })).rejects.toThrow();
    await expect(
      compressImage({ blob: source, quality: 101 }),
    ).rejects.toThrow();
  });
});
