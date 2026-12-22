import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, vi } from 'vitest';

Object.defineProperty(globalThis, 'indexedDB', {
  configurable: true,
  writable: true,
  value: new IDBFactory(),
});

class TestOffscreenCanvas {
  width: number;
  height: number;
  pixel = new Uint8ClampedArray([200, 100, 50, 255]);

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  getContext() {
    return {
      fillStyle: '',
      fillRect() {},
      drawImage() {},
      translate() {},
      rotate() {},
      scale() {},
      getImageData: () => ({ data: this.pixel.slice() }),
      putImageData: (image: { data: Uint8ClampedArray }) => {
        this.pixel = image.data.slice();
      },
    };
  }

  async convertToBlob({
    type = 'image/png',
    quality = 1,
  }: {
    type?: string;
    quality?: number;
  } = {}) {
    const size = Math.max(
      1,
      Math.round(this.width * this.height * quality * 10),
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 250);
    });
    const bytes = new Uint8Array(size);
    bytes.set(this.pixel.subarray(0, size));
    return new Blob([bytes], { type });
  }
}

Object.defineProperty(globalThis, 'OffscreenCanvas', {
  configurable: true,
  writable: true,
  value: TestOffscreenCanvas,
});

Object.defineProperty(globalThis, 'createImageBitmap', {
  configurable: true,
  writable: true,
  value: async (blob: Blob) => {
    const side = Math.max(1, Math.round(Math.sqrt(blob.size)));
    return {
      width: side,
      height: side,
      close() {},
    };
  },
});

vi.mock('@/tasks/createTaskWorker', async () => {
  const { createInMemoryWorker } = await import('@/test/createInMemoryWorker');
  return { createTaskWorker: createInMemoryWorker };
});

afterEach(cleanup);
