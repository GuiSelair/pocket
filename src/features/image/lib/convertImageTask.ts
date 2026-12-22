import { convertImage, type ConvertImageFormat } from './convertImage';

export interface ConvertImageTaskPayload {
  bytes: ArrayBuffer;
  type: string;
  format: ConvertImageFormat;
  quality: number;
}

export interface ConvertImageTaskResult {
  bytes: ArrayBuffer;
  type: string;
  size: number;
}

export async function convertImageInWorker(
  payload: ConvertImageTaskPayload,
): Promise<ConvertImageTaskResult> {
  const blob = new Blob([payload.bytes], { type: payload.type });
  const result = await convertImage({
    blob,
    format: payload.format,
    quality: payload.quality,
  });
  return {
    bytes: await result.arrayBuffer(),
    type: result.type,
    size: result.size,
  };
}
