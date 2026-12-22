export const RESIZE_PRESETS = [
  { id: 'instagram-post', width: 1080, height: 1080 },
  { id: 'stories-reels', width: 1080, height: 1920 },
  { id: 'youtube-cover', width: 1280, height: 720 },
  { id: 'full-hd', width: 1920, height: 1080 },
  { id: 'web-light', width: 800, height: null },
] as const;

export type ResizePresetId = (typeof RESIZE_PRESETS)[number]['id'];

export interface ImageSize {
  width: number;
  height: number;
}

export const MAX_RESIZE_DIMENSION = 4096;

function clampSize(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_RESIZE_DIMENSION, Math.max(1, Math.round(value)));
}

export function exceedsResizeLimit(width: number, height: number) {
  return width > MAX_RESIZE_DIMENSION || height > MAX_RESIZE_DIMENSION;
}

export function nextLockedSize(
  changed: 'width' | 'height',
  nextValue: number,
  currentWidth: number,
  currentHeight: number,
  locked: boolean,
): ImageSize {
  const requestedWidth = changed === 'width' ? nextValue : currentWidth;
  const requestedHeight = changed === 'height' ? nextValue : currentHeight;
  let width = clampSize(requestedWidth);
  let height = clampSize(requestedHeight);

  if (!locked || currentWidth <= 0 || currentHeight <= 0) {
    return { width, height };
  }

  if (changed === 'width') {
    height = clampSize((width * currentHeight) / currentWidth);
    if (
      height === MAX_RESIZE_DIMENSION &&
      width * currentHeight > height * currentWidth
    ) {
      width = clampSize((height * currentWidth) / currentHeight);
    }
    return { width, height };
  }

  width = clampSize((height * currentWidth) / currentHeight);
  if (
    width === MAX_RESIZE_DIMENSION &&
    height * currentWidth > width * currentHeight
  ) {
    height = clampSize((width * currentHeight) / currentWidth);
  }
  return { width, height };
}

export function applyResizePreset(
  presetId: ResizePresetId,
  imageWidth: number,
  imageHeight: number,
): ImageSize {
  const preset = RESIZE_PRESETS.find((item) => item.id === presetId);
  if (!preset) {
    return { width: clampSize(imageWidth), height: clampSize(imageHeight) };
  }

  if (preset.height === null) {
    const width = preset.width;
    return {
      width,
      height: clampSize((width * imageHeight) / imageWidth),
    };
  }

  return { width: preset.width, height: preset.height };
}
