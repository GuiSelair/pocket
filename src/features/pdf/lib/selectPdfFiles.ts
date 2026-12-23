import type {
  InspectPdfTaskPayload,
  InspectPdfTaskResult,
} from './inspectPdfTask';
import { MAX_PDF_BYTES, MAX_PDF_FILES } from './pdfLimits';

export type PdfRejectionReason =
  'protected' | 'tooLarge' | 'tooMany' | 'invalid' | 'failed';

export interface AcceptedPdf {
  name: string;
  bytes: ArrayBuffer;
  pageCount: number;
}

export interface RejectedPdf {
  name: string;
  reason: PdfRejectionReason;
}

export interface PdfSelection {
  accepted: AcceptedPdf[];
  rejected: RejectedPdf[];
}

type InspectPdf = (
  payload: InspectPdfTaskPayload,
) => Promise<InspectPdfTaskResult>;

// Readers accept the header anywhere in the first kilobyte.
async function hasPdfHeader(file: File) {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return new TextDecoder('latin1').decode(head).includes('%PDF-');
}

async function readPdf(
  file: File,
  inspect: InspectPdf,
): Promise<AcceptedPdf | PdfRejectionReason> {
  if (file.size > MAX_PDF_BYTES) return 'tooLarge';

  try {
    if (!(await hasPdfHeader(file))) return 'invalid';

    const bytes = await file.arrayBuffer();
    const inspection = await inspect({ bytes });
    if (inspection.status !== 'ok') return inspection.status;

    return { name: file.name, bytes, pageCount: inspection.pageCount };
  } catch {
    return 'failed';
  }
}

export async function selectPdfFiles(
  files: readonly File[],
  currentCount: number,
  inspect: InspectPdf,
): Promise<PdfSelection> {
  const accepted: AcceptedPdf[] = [];
  const rejected: RejectedPdf[] = [];

  for (const file of files) {
    if (currentCount + accepted.length >= MAX_PDF_FILES) {
      rejected.push({ name: file.name, reason: 'tooMany' });
      continue;
    }

    const result = await readPdf(file, inspect);
    if (typeof result === 'string') {
      rejected.push({ name: file.name, reason: result });
      continue;
    }
    accepted.push(result);
  }

  return { accepted, rejected };
}
