import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderPdfThumbnails } from './renderPdfThumbnails';

const pdfjs = vi.hoisted(() => ({
  getDocument: vi.fn(),
  GlobalWorkerOptions: { workerSrc: '' },
}));

vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => pdfjs);

const HANGS = new Promise<never>(() => {});

function loadingTask(pageCount: number, stuckPages: number[] = []) {
  const document = {
    getPage: (pageNumber: number) =>
      stuckPages.includes(pageNumber)
        ? HANGS
        : Promise.resolve({
            getViewport: () => ({ width: 100, height: 100 }),
            render: () => ({ promise: Promise.resolve() }),
            cleanup: () => {},
          }),
    numPages: pageCount,
  };

  return { promise: Promise.resolve(document), destroy: vi.fn(() => HANGS) };
}

async function render(pageCount: number, signal?: AbortSignal) {
  const results: [number, boolean][] = [];
  const done = renderPdfThumbnails({
    bytes: new ArrayBuffer(1),
    pageCount,
    signal: signal ?? new AbortController().signal,
    onThumbnail: (index, thumbnail) => results.push([index, !!thumbnail]),
  });
  await vi.advanceTimersByTimeAsync(60_000);
  await done;
  return results;
}

describe('renderPdfThumbnails', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    pdfjs.getDocument.mockReset();
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
      (callback) => callback(new Blob(['png'])),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('retries a stuck page with safe decoding', async () => {
    pdfjs.getDocument
      .mockReturnValueOnce(loadingTask(2, [2]))
      .mockReturnValueOnce(loadingTask(2));

    expect(await render(2)).toEqual([
      [0, true],
      [1, true],
    ]);
    expect(pdfjs.getDocument).toHaveBeenLastCalledWith(
      expect.objectContaining({ isOffscreenCanvasSupported: false }),
    );
  });

  it('fails a page that stays stuck and draws the next ones', async () => {
    pdfjs.getDocument.mockImplementation(() => loadingTask(3, [2]));

    expect(await render(3)).toEqual([
      [0, true],
      [1, false],
      [2, true],
    ]);
  });

  it('fails every page when the document never opens', async () => {
    pdfjs.getDocument.mockImplementation(() => ({
      promise: HANGS,
      destroy: () => HANGS,
    }));

    expect(await render(2)).toEqual([
      [0, false],
      [1, false],
    ]);
    expect(pdfjs.getDocument).toHaveBeenCalledTimes(2);
  });

  it('stops without results once aborted', async () => {
    const controller = new AbortController();
    pdfjs.getDocument.mockImplementation(() => loadingTask(2, [1]));
    setTimeout(() => controller.abort(), 100);

    expect(await render(2, controller.signal)).toEqual([]);
  });
});
