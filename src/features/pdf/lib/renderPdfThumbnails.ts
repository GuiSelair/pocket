const MAX_WIDTH = 240;
const MAX_HEIGHT = 320;
const ASSETS_URL = '/pdfjs';

interface RenderPdfThumbnailsOptions {
  bytes: ArrayBuffer;
  signal: AbortSignal;
  /** `null` means that page could not be drawn. */
  onThumbnail: (pageIndex: number, thumbnail: Blob | null) => void;
}

function toBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
}

export async function renderPdfThumbnails({
  bytes,
  signal,
  onThumbnail,
}: RenderPdfThumbnailsOptions) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();
  if (signal.aborted) return;

  const loadingTask = pdfjs.getDocument({
    // pdf.js transfers the buffer to its worker, so it gets a copy.
    data: bytes.slice(0),
    cMapUrl: `${ASSETS_URL}/cmaps/`,
    iccUrl: `${ASSETS_URL}/iccs/`,
    standardFontDataUrl: `${ASSETS_URL}/standard_fonts/`,
    wasmUrl: `${ASSETS_URL}/wasm/`,
  });

  try {
    const document = await loadingTask.promise;

    for (let index = 0; index < document.numPages; index += 1) {
      if (signal.aborted) return;

      let thumbnail: Blob | null = null;
      try {
        const page = await document.getPage(index + 1);
        const { width, height } = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({
          scale: Math.min(MAX_WIDTH / width, MAX_HEIGHT / height),
        });
        const canvas = window.document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport }).promise;
        thumbnail = await toBlob(canvas);
        page.cleanup();
      } catch {
        thumbnail = null;
      }

      if (signal.aborted) return;
      onThumbnail(index, thumbnail);
    }
  } finally {
    await loadingTask.destroy();
  }
}
