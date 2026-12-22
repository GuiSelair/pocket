import { describe, expect, it } from 'vitest';

import {
  CONVERT_IMAGE_FORMATS,
  DEFAULT_CONVERT_QUALITY,
  convertImage,
} from './convertImage';
import { createTestImageFile } from './createTestImageFile';

interface CanvasTrace {
  fillStyle: string;
  fillRectCalls: number;
  drawImageCalls: number;
}

function installTracingCanvas() {
  const traces: CanvasTrace[] = [];
  const previousCanvas = globalThis.OffscreenCanvas;

  class TracingOffscreenCanvas {
    width: number;
    height: number;
    private readonly trace: CanvasTrace;

    constructor(width: number, height: number) {
      this.width = width;
      this.height = height;
      this.trace = { fillStyle: '', fillRectCalls: 0, drawImageCalls: 0 };
      traces.push(this.trace);
    }

    getContext() {
      const trace = this.trace;
      return {
        get fillStyle() {
          return trace.fillStyle;
        },
        set fillStyle(value: string) {
          trace.fillStyle = value;
        },
        fillRect() {
          trace.fillRectCalls += 1;
        },
        drawImage() {
          trace.drawImageCalls += 1;
        },
      };
    }

    async convertToBlob({
      type = 'image/png',
    }: {
      type?: string;
      quality?: number;
    } = {}) {
      return new Blob([new Uint8Array(16)], { type });
    }
  }

  Object.defineProperty(globalThis, 'OffscreenCanvas', {
    configurable: true,
    writable: true,
    value: TracingOffscreenCanvas,
  });

  return {
    traces,
    restore() {
      Object.defineProperty(globalThis, 'OffscreenCanvas', {
        configurable: true,
        writable: true,
        value: previousCanvas,
      });
    },
  };
}

describe('convertImage', () => {
  it('converts between JPG, PNG and WebP and keeps AVIF out of the list', async () => {
    expect(CONVERT_IMAGE_FORMATS).toEqual(['jpeg', 'png', 'webp']);
    expect(DEFAULT_CONVERT_QUALITY).toBe(85);

    const source = createTestImageFile('png', { size: 400 });
    const jpeg = await convertImage({
      blob: source,
      format: 'jpeg',
      quality: 85,
    });
    const png = await convertImage({ blob: source, format: 'png' });
    const webp = await convertImage({
      blob: source,
      format: 'webp',
      quality: 85,
    });

    expect(jpeg.type).toBe('image/jpeg');
    expect(png.type).toBe('image/png');
    expect(webp.type).toBe('image/webp');
  });

  it('fills a white background when converting to JPG', async () => {
    const canvas = installTracingCanvas();

    try {
      await convertImage({
        blob: createTestImageFile('png', { size: 400 }),
        format: 'jpeg',
        quality: 85,
      });

      expect(canvas.traces[0]?.fillStyle).toBe('#ffffff');
      expect(canvas.traces[0]?.fillRectCalls).toBe(1);
      expect(canvas.traces[0]?.drawImageCalls).toBe(1);
    } finally {
      canvas.restore();
    }
  });

  it('does not paint a background when converting to PNG or WebP', async () => {
    const canvas = installTracingCanvas();

    try {
      await convertImage({
        blob: createTestImageFile('png', { size: 400 }),
        format: 'png',
      });
      await convertImage({
        blob: createTestImageFile('png', { size: 400 }),
        format: 'webp',
        quality: 85,
      });

      expect(canvas.traces.every((trace) => trace.fillRectCalls === 0)).toBe(
        true,
      );
    } finally {
      canvas.restore();
    }
  });

  it('rejects quality outside 10 to 100 for JPG and WebP', async () => {
    const source = createTestImageFile('jpeg');

    await expect(
      convertImage({ blob: source, format: 'jpeg', quality: 9 }),
    ).rejects.toThrow();
    await expect(
      convertImage({ blob: source, format: 'webp', quality: 101 }),
    ).rejects.toThrow();
  });
});
