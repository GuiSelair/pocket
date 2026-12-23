import { PDFDocument, type PDFPage } from '@cantoo/pdf-lib';

export interface MergePdfPage {
  fileIndex: number;
  pageIndex: number;
}

export interface MergePdfTaskPayload {
  files: ArrayBuffer[];
  pages: MergePdfPage[];
}

export interface MergePdfTaskResult {
  bytes: ArrayBuffer;
}

export async function mergePdfInWorker({
  files,
  pages,
}: MergePdfTaskPayload): Promise<MergePdfTaskResult> {
  const output = await PDFDocument.create();
  const copies: PDFPage[] = new Array(pages.length);

  // One copyPages call per file keeps shared fonts and images from repeating.
  for (const [fileIndex, bytes] of files.entries()) {
    const positions = pages.flatMap((page, position) =>
      page.fileIndex === fileIndex ? [position] : [],
    );
    if (positions.length === 0) continue;

    const source = await PDFDocument.load(new Uint8Array(bytes), {
      updateMetadata: false,
    });
    const copied = await output.copyPages(
      source,
      positions.map((position) => pages[position].pageIndex),
    );
    positions.forEach((position, index) => {
      copies[position] = copied[index];
    });
  }

  for (const page of copies) output.addPage(page);

  const saved = await output.save();
  return { bytes: new Uint8Array(saved).buffer };
}
