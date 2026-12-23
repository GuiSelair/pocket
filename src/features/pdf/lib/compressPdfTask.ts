import { compressPdf } from './compressPdf';
import type { CompressPdfInput, CompressPdfResult } from './compressPdf';

export type CompressPdfTaskPayload = CompressPdfInput;
export type CompressPdfTaskResult = CompressPdfResult;

export async function compressPdfInWorker(
  payload: CompressPdfTaskPayload,
): Promise<CompressPdfTaskResult> {
  return compressPdf(payload);
}
