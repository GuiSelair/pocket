import { hasAdjustments } from './colorAdjustments';
import type { EditOperations } from './editImage';

interface Size {
  width: number;
  height: number;
}

export function listEditOperations(
  { crop, rotation, flipHorizontal, flipVertical, ...edit }: EditOperations,
  croppedSize: Size,
) {
  const isCropped =
    crop.x !== 0 || crop.y !== 0 || crop.width !== 1 || crop.height !== 1;
  const isResized =
    edit.width !== croppedSize.width || edit.height !== croppedSize.height;

  const operations: [string, boolean][] = [
    ['crop', isCropped],
    ['rotate', rotation !== 0],
    ['flip', flipHorizontal || flipVertical],
    ['resize', isResized],
    ['filter', edit.color.filter !== 'original'],
    ['adjust', hasAdjustments(edit.color)],
  ];

  return operations.filter(([, applied]) => applied).map(([name]) => name);
}
