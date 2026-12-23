import { EncryptedPDFError, PDFDocument } from '@cantoo/pdf-lib';

const JPEG_QUALITY = 0.72;
const MAX_PAGE_SIDE = 1400;
const ASSETS_URL = '/pdfjs';

export interface CompressPdfInput {
  bytes: ArrayBuffer;
}

export type CompressPdfResult =
  | {
      status: 'ok';
      bytes: ArrayBuffer;
      originalSize: number;
      resultSize: number;
      pageCount: number;
    }
  | {
      status: 'unchanged';
      bytes: ArrayBuffer;
      originalSize: number;
      resultSize: number;
      pageCount: number;
    }
  | { status: 'protected' }
  | { status: 'invalid' };

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

async function inspectBytes(bytes: ArrayBuffer) {
  try {
    const document = await PDFDocument.load(new Uint8Array(bytes), {
      updateMetadata: false,
    });
    const pageCount = document.getPageCount();
    if (pageCount === 0) return { status: 'invalid' as const };
    return { status: 'ok' as const, document, pageCount };
  } catch (error) {
    if (error instanceof EncryptedPDFError) {
      return { status: 'protected' as const };
    }
    return { status: 'invalid' as const };
  }
}

async function rewritePdf(document: PDFDocument) {
  return document.save({ useObjectStreams: true });
}

function createCanvas(width: number, height: number) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  const canvas = window.document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function canvasToJpeg(canvas: OffscreenCanvas | HTMLCanvasElement) {
  if ('convertToBlob' in canvas) {
    return canvas.convertToBlob({
      type: 'image/jpeg',
      quality: JPEG_QUALITY,
    });
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not encode the page.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      JPEG_QUALITY,
    );
  });
}

async function rasterizePdf(bytes: ArrayBuffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(0),
    cMapUrl: `${ASSETS_URL}/cmaps/`,
    iccUrl: `${ASSETS_URL}/iccs/`,
    standardFontDataUrl: `${ASSETS_URL}/standard_fonts/`,
    wasmUrl: `${ASSETS_URL}/wasm/`,
    isOffscreenCanvasSupported: typeof OffscreenCanvas !== 'undefined',
  });

  try {
    const source = await loadingTask.promise;
    const output = await PDFDocument.create();

    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      const page = await source.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(
        1.5,
        MAX_PAGE_SIDE / Math.max(base.width, base.height),
      );
      const viewport = page.getViewport({ scale });
      const canvas = createCanvas(
        Math.ceil(viewport.width),
        Math.ceil(viewport.height),
      );
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Could not draw the page.');

      await page.render({
        canvas: canvas as HTMLCanvasElement,
        canvasContext: context as CanvasRenderingContext2D,
        viewport,
      }).promise;

      const jpeg = await canvasToJpeg(canvas);
      const image = await output.embedJpg(await jpeg.arrayBuffer());
      const drawn = output.addPage([base.width, base.height]);
      drawn.drawImage(image, {
        x: 0,
        y: 0,
        width: base.width,
        height: base.height,
      });
      page.cleanup();
    }

    return output.save({ useObjectStreams: true });
  } finally {
    void loadingTask.destroy();
  }
}

function pickSmallest(candidates: Uint8Array[]) {
  return candidates.reduce((smallest, current) =>
    current.byteLength < smallest.byteLength ? current : smallest,
  );
}

export async function compressPdf({
  bytes,
}: CompressPdfInput): Promise<CompressPdfResult> {
  const originalSize = bytes.byteLength;
  const inspected = await inspectBytes(bytes);
  if (inspected.status !== 'ok') return inspected;

  const candidates: Uint8Array[] = [];

  try {
    candidates.push(await rewritePdf(inspected.document));
  } catch {
    // Keep going: rasterizing can still produce a smaller file.
  }

  try {
    candidates.push(await rasterizePdf(bytes));
  } catch {
    // Rasterizing needs a canvas; rewrite alone may already be enough.
  }

  if (candidates.length === 0) return { status: 'invalid' };

  const smallest = pickSmallest(candidates);
  if (smallest.byteLength >= originalSize) {
    return {
      status: 'unchanged',
      bytes: toArrayBuffer(smallest),
      originalSize,
      resultSize: smallest.byteLength,
      pageCount: inspected.pageCount,
    };
  }

  return {
    status: 'ok',
    bytes: toArrayBuffer(smallest),
    originalSize,
    resultSize: smallest.byteLength,
    pageCount: inspected.pageCount,
  };
}
