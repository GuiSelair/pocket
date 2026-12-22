import { describe, expect, it } from 'vitest';

import {
  RESIZE_PRESETS,
  applyResizePreset,
  nextLockedSize,
} from './resizeGeometry';

describe('resizeGeometry', () => {
  it('lists the five ready size presets', () => {
    expect(RESIZE_PRESETS.map((preset) => preset.id)).toEqual([
      'instagram-post',
      'stories-reels',
      'youtube-cover',
      'full-hd',
      'web-light',
    ]);
  });

  it('keeps the aspect ratio when the lock is on', () => {
    expect(nextLockedSize('width', 200, 400, 200, true)).toEqual({
      width: 200,
      height: 100,
    });
    expect(nextLockedSize('height', 50, 400, 200, true)).toEqual({
      width: 100,
      height: 50,
    });
  });

  it('lets width and height change independently when the lock is off', () => {
    expect(nextLockedSize('width', 200, 400, 200, false)).toEqual({
      width: 200,
      height: 200,
    });
  });

  it('caps oversized resize values at 4096 px', () => {
    expect(nextLockedSize('width', 8000, 400, 200, false)).toEqual({
      width: 4096,
      height: 200,
    });
    expect(nextLockedSize('width', 8000, 400, 200, true)).toEqual({
      width: 4096,
      height: 2048,
    });
    expect(nextLockedSize('height', 9000, 200, 400, true)).toEqual({
      width: 2048,
      height: 4096,
    });
  });

  it('applies each preset to the current image size', () => {
    expect(applyResizePreset('instagram-post', 400, 200)).toEqual({
      width: 1080,
      height: 1080,
    });
    expect(applyResizePreset('stories-reels', 400, 200)).toEqual({
      width: 1080,
      height: 1920,
    });
    expect(applyResizePreset('youtube-cover', 400, 200)).toEqual({
      width: 1280,
      height: 720,
    });
    expect(applyResizePreset('full-hd', 400, 200)).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(applyResizePreset('web-light', 400, 200)).toEqual({
      width: 800,
      height: 400,
    });
  });
});
