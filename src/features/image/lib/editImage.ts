import {
  applyColorMatrix,
  buildColorMatrix,
  isNeutralColor,
  NEUTRAL_COLOR,
  type ColorSettings,
} from './colorAdjustments';
import type { CropRect } from './cropGeometry';

export interface EditOperations {
  rotation: 0 | 90 | 180 | 270;
  flipHorizontal: boolean;
  flipVertical: boolean;
  crop: CropRect;
  width: number;
  height: number;
  color: ColorSettings;
}

export interface EditImageInput {
  blob: Blob;
  operations: EditOperations;
}

interface Canvas2D {
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  scale(x: number, y: number): void;
  drawImage(
    image: CanvasImageSource,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;
  drawImage(
    image: CanvasImageSource,
    dx: number,
    dy: number,
    dw?: number,
    dh?: number,
  ): void;
  getImageData(sx: number, sy: number, sw: number, sh: number): ImageData;
  putImageData(data: ImageData, dx: number, dy: number): void;
}

function mimeFromType(type: string) {
  if (type === 'image/png' || type === 'image/webp' || type === 'image/jpeg') {
    return type;
  }
  return 'image/jpeg';
}

function orientedSize(
  width: number,
  height: number,
  rotation: EditOperations['rotation'],
) {
  if (rotation === 90 || rotation === 270) {
    return { width: height, height: width };
  }
  return { width, height };
}

function createCanvas(width: number, height: number) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function canvasToBlob(
  canvas: OffscreenCanvas | HTMLCanvasElement,
  type: string,
) {
  if ('convertToBlob' in canvas) {
    return canvas.convertToBlob({
      type,
      quality: type === 'image/png' ? undefined : 0.92,
    });
  }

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
      type === 'image/png' ? undefined : 0.92,
    );
  });
}

function getContext(canvas: OffscreenCanvas | HTMLCanvasElement): Canvas2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare the image.');
  return context as Canvas2D;
}

export function isUnchangedEdit(
  operations: EditOperations,
  width: number,
  height: number,
) {
  return (
    operations.rotation === 0 &&
    !operations.flipHorizontal &&
    !operations.flipVertical &&
    operations.crop.x === 0 &&
    operations.crop.y === 0 &&
    operations.crop.width === 1 &&
    operations.crop.height === 1 &&
    operations.width === width &&
    operations.height === height &&
    isNeutralColor(operations.color)
  );
}

export async function editImage({
  blob,
  operations,
}: EditImageInput): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  try {
    if (isUnchangedEdit(operations, bitmap.width, bitmap.height)) {
      return blob;
    }

    const type = mimeFromType(blob.type);
    const oriented = orientedSize(
      bitmap.width,
      bitmap.height,
      operations.rotation,
    );
    const orientedCanvas = createCanvas(oriented.width, oriented.height);
    const orientedContext = getContext(orientedCanvas);

    orientedContext.translate(oriented.width / 2, oriented.height / 2);
    orientedContext.scale(
      operations.flipHorizontal ? -1 : 1,
      operations.flipVertical ? -1 : 1,
    );
    orientedContext.rotate((operations.rotation * Math.PI) / 180);
    orientedContext.drawImage(
      bitmap,
      -bitmap.width / 2,
      -bitmap.height / 2,
      bitmap.width,
      bitmap.height,
    );

    const cropX = Math.round(operations.crop.x * oriented.width);
    const cropY = Math.round(operations.crop.y * oriented.height);
    const cropWidth = Math.max(
      1,
      Math.round(operations.crop.width * oriented.width),
    );
    const cropHeight = Math.max(
      1,
      Math.round(operations.crop.height * oriented.height),
    );

    const outputWidth = Math.max(1, Math.round(operations.width));
    const outputHeight = Math.max(1, Math.round(operations.height));
    const outputCanvas = createCanvas(outputWidth, outputHeight);
    const outputContext = getContext(outputCanvas);
    outputContext.drawImage(
      orientedCanvas as CanvasImageSource,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      outputWidth,
      outputHeight,
    );

    if (!isNeutralColor(operations.color)) {
      const image = outputContext.getImageData(0, 0, outputWidth, outputHeight);
      applyColorMatrix(image.data, buildColorMatrix(operations.color));
      outputContext.putImageData(image, 0, 0);
    }

    const result = await canvasToBlob(outputCanvas, type);
    return new Blob([result], { type });
  } finally {
    bitmap.close();
  }
}

export async function orientImage(
  blob: Blob,
  rotation: EditOperations['rotation'],
  flipHorizontal: boolean,
  flipVertical: boolean,
) {
  if (rotation === 0 && !flipHorizontal && !flipVertical) {
    return blob;
  }

  const size = await readImageSize(blob);
  const oriented =
    rotation === 90 || rotation === 270
      ? { width: size.height, height: size.width }
      : size;

  return editImage({
    blob,
    operations: {
      rotation,
      flipHorizontal,
      flipVertical,
      crop: { x: 0, y: 0, width: 1, height: 1 },
      width: oriented.width,
      height: oriented.height,
      color: NEUTRAL_COLOR,
    },
  });
}

export async function readImageSize(blob: Blob) {
  const bitmap = await createImageBitmap(blob);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return size;
}
