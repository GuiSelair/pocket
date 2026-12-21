import { compressImage } from './compressImage';

export interface CompressImageTaskPayload {
  bytes: ArrayBuffer;
  type: string;
  quality: number;
}

export interface CompressImageTaskResult {
  bytes: ArrayBuffer;
  type: string;
  size: number;
}

export async function compressImageInWorker(
  payload: CompressImageTaskPayload,
): Promise<CompressImageTaskResult> {
  const blob = new Blob([payload.bytes], { type: payload.type });
  const result = await compressImage({ blob, quality: payload.quality });
  return {
    bytes: await result.arrayBuffer(),
    type: result.type,
    size: result.size,
  };
}
