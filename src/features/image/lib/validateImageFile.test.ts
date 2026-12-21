import { describe, expect, it } from 'vitest';

import { createTestImageFile } from './createTestImageFile';
import { MAX_IMAGE_BYTES, validateImageFile } from './validateImageFile';

describe('validateImageFile', () => {
  it('accepts one JPG, PNG or WebP image', async () => {
    await expect(
      validateImageFile(createTestImageFile('jpeg')),
    ).resolves.toEqual({ ok: true, format: 'jpeg' });
    await expect(
      validateImageFile(createTestImageFile('png')),
    ).resolves.toEqual({ ok: true, format: 'png' });
    await expect(
      validateImageFile(createTestImageFile('webp')),
    ).resolves.toEqual({ ok: true, format: 'webp' });
  });

  it('rejects unsupported files with a friendly reason', async () => {
    await expect(
      validateImageFile(createTestImageFile('pdf')),
    ).resolves.toEqual({ ok: false, reason: 'unsupported' });
    await expect(
      validateImageFile(createTestImageFile('avif')),
    ).resolves.toEqual({ ok: false, reason: 'unsupported' });
  });

  it('rejects images larger than 25 MB', async () => {
    const file = createTestImageFile('jpeg', { size: MAX_IMAGE_BYTES + 1 });

    await expect(validateImageFile(file)).resolves.toEqual({
      ok: false,
      reason: 'too-large',
    });
  });

  it('accepts an image of exactly 25 MB', async () => {
    const file = createTestImageFile('png', { size: MAX_IMAGE_BYTES });

    await expect(validateImageFile(file)).resolves.toEqual({
      ok: true,
      format: 'png',
    });
  });
});
