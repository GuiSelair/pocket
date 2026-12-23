import type { PDFDocumentProxy } from 'pdfjs-dist';

const MAX_WIDTH = 240;
const MAX_HEIGHT = 320;
const ASSETS_URL = '/pdfjs';
const STALL_LIMIT_MS = 10_000;
const MAX_STALLS_PER_FILE = 3;

// Retried after a stall: these features are uneven across mobile browsers.
const SAFE_DECODING = {
  isOffscreenCanvasSupported: false,
  isImageDecoderSupported: false,
};

class RenderStalledError extends Error {}

interface RenderPdfThumbnailsOptions {
  bytes: ArrayBuffer;
  pageCount: number;
  signal: AbortSignal;
  /** `null` means that page could not be drawn. */
  onThumbnail: (pageIndex: number, thumbnail: Blob | null) => void;
}

/**
 * pdf.js never settles when its worker dies or hangs, so every step needs a
 * limit. A hidden tab pauses rendering, so that time does not count.
 */
function withStallLimit<T>(work: Promise<T>, signal: AbortSignal) {
  return new Promise<T>((resolve, reject) => {
    let timer: number | undefined;

    function stall() {
      reject(new RenderStalledError());
    }

    function restart() {
      window.clearTimeout(timer);
      if (!window.document.hidden) {
        timer = window.setTimeout(stall, STALL_LIMIT_MS);
      }
    }

    window.document.addEventListener('visibilitychange', restart);
    signal.addEventListener('abort', stall);
    restart();

    work.then(resolve, reject).finally(() => {
      window.clearTimeout(timer);
      window.document.removeEventListener('visibilitychange', restart);
      signal.removeEventListener('abort', stall);
    });
  });
}

function toBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
}

async function drawPage(document: PDFDocumentProxy, pageNumber: number) {
  const page = await document.getPage(pageNumber);
  const { width, height } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: Math.min(MAX_WIDTH / width, MAX_HEIGHT / height),
  });
  const canvas = window.document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;
  const thumbnail = await toBlob(canvas);
  // Mobile Safari caps the memory held by canvases.
  canvas.width = 0;
  page.cleanup();
  return thumbnail;
}

export async function renderPdfThumbnails({
  bytes,
  pageCount,
  signal,
  onThumbnail,
}: RenderPdfThumbnailsOptions) {
  let nextPage = 0;
  let stalls = 0;
  let stalledPage = -1;

  function publish(thumbnail: Blob | null) {
    onThumbnail(nextPage, thumbnail);
    nextPage += 1;
  }

  try {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();

    while (nextPage < pageCount && !signal.aborted) {
      const loadingTask = pdfjs.getDocument({
        // pdf.js transfers the buffer to its worker, so it gets a copy.
        data: bytes.slice(0),
        cMapUrl: `${ASSETS_URL}/cmaps/`,
        iccUrl: `${ASSETS_URL}/iccs/`,
        standardFontDataUrl: `${ASSETS_URL}/standard_fonts/`,
        wasmUrl: `${ASSETS_URL}/wasm/`,
        ...(stalls > 0 ? SAFE_DECODING : {}),
      });

      let isOpen = false;

      try {
        const document = await withStallLimit(loadingTask.promise, signal);
        isOpen = true;

        while (nextPage < pageCount && !signal.aborted) {
          const drawing = drawPage(document, nextPage + 1).catch(() => null);
          const thumbnail = await withStallLimit(drawing, signal);
          if (!signal.aborted) publish(thumbnail);
        }
      } catch (error) {
        if (!(error instanceof RenderStalledError)) throw error;
        if (signal.aborted) return;

        stalls += 1;
        const cannotOpen = !isOpen && stalls > 1;
        if (cannotOpen || stalls >= MAX_STALLS_PER_FILE) throw error;
        if (stalledPage === nextPage) publish(null);
        stalledPage = nextPage;
      } finally {
        // Not awaited: a stuck worker never confirms that it stopped.
        void loadingTask.destroy();
      }
    }
  } catch {
    while (nextPage < pageCount && !signal.aborted) publish(null);
  }
}
