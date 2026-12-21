export const CROP_ASPECTS = ['1:1', '16:9', '4:3', '9:16', '4:5'] as const;

export type CropAspect = 'free' | (typeof CROP_ASPECTS)[number];

export type CropHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MIN_CROP = 0.05;

const ASPECT_RATIO: Record<(typeof CROP_ASPECTS)[number], number> = {
  '1:1': 1,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '9:16': 9 / 16,
  '4:5': 4 / 5,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function createDefaultCrop(): CropRect {
  return { x: 0, y: 0, width: 1, height: 1 };
}

export function cropForAspect(
  aspect: CropAspect,
  imageWidth: number,
  imageHeight: number,
): CropRect {
  if (aspect === 'free') return createDefaultCrop();

  const target = ASPECT_RATIO[aspect];
  const imageRatio = imageWidth / imageHeight;
  let width = 1;
  let height = 1;

  if (imageRatio > target) {
    width = target / imageRatio;
  } else {
    height = imageRatio / target;
  }

  return {
    x: (1 - width) / 2,
    y: (1 - height) / 2,
    width,
    height,
  };
}

export function rotateCrop(
  crop: CropRect,
  direction: 'left' | 'right',
): CropRect {
  if (direction === 'right') {
    return {
      x: 1 - crop.y - crop.height,
      y: crop.x,
      width: crop.height,
      height: crop.width,
    };
  }

  return {
    x: crop.y,
    y: 1 - crop.x - crop.width,
    width: crop.height,
    height: crop.width,
  };
}

export function flipCrop(
  crop: CropRect,
  axis: 'horizontal' | 'vertical',
): CropRect {
  if (axis === 'horizontal') {
    return { ...crop, x: 1 - crop.x - crop.width };
  }
  return { ...crop, y: 1 - crop.y - crop.height };
}

export function moveCrop(crop: CropRect, dx: number, dy: number): CropRect {
  return {
    ...crop,
    x: clamp(crop.x + dx, 0, 1 - crop.width),
    y: clamp(crop.y + dy, 0, 1 - crop.height),
  };
}

function applyAspect(
  crop: CropRect,
  aspect: CropAspect,
  imageWidth: number,
  imageHeight: number,
  handle: CropHandle,
): CropRect {
  if (aspect === 'free') return crop;

  const target = ASPECT_RATIO[aspect];
  const next = { ...crop };
  const pixelRatio = (next.width * imageWidth) / (next.height * imageHeight);

  if (handle === 'n' || handle === 's') {
    next.width = (next.height * imageHeight * target) / imageWidth;
  } else if (pixelRatio > target) {
    next.width = (next.height * imageHeight * target) / imageWidth;
  } else {
    next.height = (next.width * imageWidth) / (target * imageHeight);
  }

  next.width = clamp(next.width, MIN_CROP, 1);
  next.height = clamp(next.height, MIN_CROP, 1);

  if (handle.includes('w')) next.x = crop.x + crop.width - next.width;
  if (handle.includes('n')) next.y = crop.y + crop.height - next.height;

  next.x = clamp(next.x, 0, 1 - next.width);
  next.y = clamp(next.y, 0, 1 - next.height);
  return next;
}

export function resizeCrop(
  crop: CropRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  aspect: CropAspect,
  imageWidth: number,
  imageHeight: number,
): CropRect {
  const next = { ...crop };

  if (handle.includes('e')) {
    next.width = clamp(crop.width + dx, MIN_CROP, 1 - crop.x);
  }
  if (handle.includes('s')) {
    next.height = clamp(crop.height + dy, MIN_CROP, 1 - crop.y);
  }
  if (handle.includes('w')) {
    const width = clamp(crop.width - dx, MIN_CROP, crop.x + crop.width);
    next.x = crop.x + crop.width - width;
    next.width = width;
  }
  if (handle.includes('n')) {
    const height = clamp(crop.height - dy, MIN_CROP, crop.y + crop.height);
    next.y = crop.y + crop.height - height;
    next.height = height;
  }

  return applyAspect(next, aspect, imageWidth, imageHeight, handle);
}
