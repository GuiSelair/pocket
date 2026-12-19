import { ISO_HEIGHT, ISO_WIDTH, isometricRects } from './isometricPixels';
import { PixelArt } from './PixelArt';

export function IsometricCompact() {
  return (
    <PixelArt rects={isometricRects} width={ISO_WIDTH} height={ISO_HEIGHT} />
  );
}
