import { EncryptedPDFError, PDFDocument } from '@cantoo/pdf-lib';

export interface InspectPdfTaskPayload {
  bytes: ArrayBuffer;
}

export type InspectPdfTaskResult =
  | { status: 'ok'; pageCount: number }
  | { status: 'protected' }
  | { status: 'invalid' };

export async function inspectPdfInWorker({
  bytes,
}: InspectPdfTaskPayload): Promise<InspectPdfTaskResult> {
  try {
    const document = await PDFDocument.load(new Uint8Array(bytes), {
      updateMetadata: false,
    });
    // A damaged file can load and only fail when its page tree is read.
    const pageCount = document.getPageCount();
    if (pageCount === 0) return { status: 'invalid' };
    return { status: 'ok', pageCount };
  } catch (error) {
    if (error instanceof EncryptedPDFError) return { status: 'protected' };
    return { status: 'invalid' };
  }
}
