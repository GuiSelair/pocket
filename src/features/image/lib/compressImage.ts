export const MIN_IMAGE_QUALITY = 10;
export const MAX_IMAGE_QUALITY = 100;
export const DEFAULT_IMAGE_QUALITY = 80;
export const LIGHTER_IMAGE_QUALITY = 40;
export const BALANCED_IMAGE_QUALITY = 80;
export const HIGH_IMAGE_QUALITY = 95;

export interface CompressImageInput {
  blob: Blob;
  quality: number;
}

function mimeFromType(type: string) {
  if (type === 'image/png' || type === 'image/webp' || type === 'image/jpeg') {
    return type;
  }
  return 'image/jpeg';
}

async function encodeWithCanvas(blob: Blob, type: string, quality: number) {
  const bitmap = await createImageBitmap(blob);
  try {
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare the image.');
      context.drawImage(bitmap, 0, 0);
      return canvas.convertToBlob({
        type,
        quality: type === 'image/png' ? undefined : quality / 100,
      });
    }

    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not prepare the image.');
    context.drawImage(bitmap, 0, 0);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result) {
            reject(new Error('Could not prepare the image.'));
            return;
          }
          resolve(result);
        },
        type,
        type === 'image/png' ? undefined : quality / 100,
      );
    });
  } finally {
    bitmap.close();
  }
}

export async function compressImage({
  blob,
  quality,
}: CompressImageInput): Promise<Blob> {
  if (quality < MIN_IMAGE_QUALITY || quality > MAX_IMAGE_QUALITY) {
    throw new Error('Quality must stay between 10 and 100.');
  }

  const type = mimeFromType(blob.type);
  const result = await encodeWithCanvas(blob, type, quality);
  return new Blob([result], { type });
}
