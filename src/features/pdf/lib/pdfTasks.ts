import { createTask } from '@/tasks/createTask';

export const PDF_TASK_TIMEOUT_MS = 60_000;

export const inspectPdfTask = createTask('inspectPdf', {
  timeoutMs: PDF_TASK_TIMEOUT_MS,
});

export const mergePdfTask = createTask('mergePdf', {
  timeoutMs: PDF_TASK_TIMEOUT_MS,
});

export const compressPdfTask = createTask('compressPdf', {
  timeoutMs: PDF_TASK_TIMEOUT_MS,
});
