import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createTestImageFile } from './createTestImageFile';
import {
  IMAGE_TTL_MS,
  acceptCurrentImage,
  clearImageStore,
  loadImageSession,
  revertToOriginalImage,
  saveOriginalImage,
} from './imageStore';

describe('imageStore', () => {
  beforeEach(async () => {
    vi.spyOn(Date, 'now').mockReturnValue(
      Date.parse('2026-12-21T12:00:00.000Z'),
    );
    await clearImageStore();
  });

  afterEach(async () => {
    await clearImageStore();
    vi.restoreAllMocks();
  });

  it('keeps the original image after a reload within 24 hours', async () => {
    const original = createTestImageFile('jpeg', { name: 'praia.jpg' });
    await saveOriginalImage(original);

    const session = await loadImageSession();

    expect(session?.original.name).toBe('praia.jpg');
    expect(session?.original.type).toBe('image/jpeg');
    expect(session?.current.name).toBe('praia.jpg');
    expect(await session?.original.blob.arrayBuffer()).toEqual(
      await original.arrayBuffer(),
    );
  });

  it('stores only the original and the last accepted version', async () => {
    const original = createTestImageFile('png', { name: 'logo.png' });
    const accepted = createTestImageFile('png', {
      name: 'logo.png',
      size: 8,
    });
    await saveOriginalImage(original);
    await acceptCurrentImage(accepted);

    const session = await loadImageSession();
    expect(session?.original.size).toBe(original.size);
    expect(session?.current.size).toBe(accepted.size);
    expect(session?.current).not.toBe(session?.original);
  });

  it('does not keep an unaccepted preview as the current image', async () => {
    const original = createTestImageFile('webp', { name: 'capa.webp' });
    await saveOriginalImage(original);

    const session = await loadImageSession();
    expect(session?.current.size).toBe(original.size);
    expect(session?.current.name).toBe('capa.webp');
  });

  it('expires and clears images after 24 hours', async () => {
    await saveOriginalImage(createTestImageFile('jpeg'));

    vi.spyOn(Date, 'now').mockReturnValue(
      Date.parse('2026-12-21T12:00:00.000Z') + IMAGE_TTL_MS + 1,
    );

    await expect(loadImageSession()).resolves.toBeNull();
  });

  it('restores the original after an accepted change is reverted', async () => {
    const original = createTestImageFile('jpeg', {
      name: 'foto.jpg',
      size: 20,
    });
    const accepted = createTestImageFile('jpeg', {
      name: 'foto.jpg',
      size: 10,
    });
    await saveOriginalImage(original);
    await acceptCurrentImage(accepted);

    await revertToOriginalImage();
    const session = await loadImageSession();

    expect(session?.current.size).toBe(original.size);
    expect(session?.original.size).toBe(original.size);
  });
});
