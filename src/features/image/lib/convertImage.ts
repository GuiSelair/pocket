export const MIN_CONVERT_QUALITY = 10;
export const MAX_CONVERT_QUALITY = 100;
export const DEFAULT_CONVERT_QUALITY = 85;
export const CONVERT_IMAGE_FORMATS = ['jpeg', 'png', 'webp'] as const;
export const DEFAULT_CONVERT_FORMAT: ConvertImageFormat = 'jpeg';

export type ConvertImageFormat = (typeof CONVERT_IMAGE_FORMATS)[number];

const MIME_BY_FORMAT: Record<ConvertImageFormat, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export interface ConvertImageInput {
  blob: Blob;
  format: ConvertImageFormat;
  quality?: number;
}

function fillWhiteBackground(
  context: {
    fillStyle: string | CanvasGradient | CanvasPattern;
    fillRect: (x: number, y: number, width: number, height: number) => void;
  },
  width: number,
  height: number,
) {
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
}

async function encodeWithCanvas(
  blob: Blob,
  type: string,
  quality: number,
  fillWhite: boolean,
) {
  const bitmap = await createImageBitmap(blob);
  try {
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare the image.');
      if (fillWhite) {
        fillWhiteBackground(context, bitmap.width, bitmap.height);
      }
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
    if (fillWhite) {
      fillWhiteBackground(context, bitmap.width, bitmap.height);
    }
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

export async function convertImage({
  blob,
  format,
  quality = DEFAULT_CONVERT_QUALITY,
}: ConvertImageInput): Promise<Blob> {
  if (
    format !== 'png' &&
    (quality < MIN_CONVERT_QUALITY || quality > MAX_CONVERT_QUALITY)
  ) {
    throw new Error('Quality must stay between 10 and 100.');
  }

  const type = MIME_BY_FORMAT[format];
  const result = await encodeWithCanvas(blob, type, quality, format === 'jpeg');
  return new Blob([result], { type });
}
