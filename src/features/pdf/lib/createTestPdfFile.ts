import { PDFDocument } from '@cantoo/pdf-lib';

import { PDF_MIME_TYPE } from './pdfLimits';

interface TestPdfOptions {
  name?: string;
  /** Each page gets its own width, so tests can follow it through a merge. */
  widths?: number[];
  userPassword?: string;
  ownerPassword?: string;
}

export async function createTestPdfFile({
  name = 'documento.pdf',
  widths = [200],
  userPassword,
  ownerPassword,
}: TestPdfOptions = {}) {
  const document = await PDFDocument.create();
  for (const width of widths) document.addPage([width, 300]);
  if (userPassword !== undefined || ownerPassword !== undefined) {
    document.encrypt({ userPassword, ownerPassword });
  }
  const bytes = new Uint8Array(await document.save());
  return new File([bytes], name, { type: PDF_MIME_TYPE });
}
