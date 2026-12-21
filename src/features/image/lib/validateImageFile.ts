export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export type ImageFormat = 'jpeg' | 'png' | 'webp';

export type ImageValidationResult =
  | { ok: true; format: ImageFormat }
  | { ok: false; reason: 'unsupported' | 'too-large' };

function detectFormat(header: Uint8Array): ImageFormat | null {
  if (
    header.length >= 3 &&
    header[0] === 0xff &&
    header[1] === 0xd8 &&
    header[2] === 0xff
  ) {
    return 'jpeg';
  }

  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return 'png';
  }

  if (
    header.length >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50
  ) {
    return 'webp';
  }

  return null;
}

export async function validateImageFile(
  file: File,
): Promise<ImageValidationResult> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const format = detectFormat(header);

  if (!format) return { ok: false, reason: 'unsupported' };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, reason: 'too-large' };

  return { ok: true, format };
}
