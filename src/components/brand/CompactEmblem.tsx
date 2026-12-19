import {
  EMBLEM_ART_HEIGHT,
  EMBLEM_ART_WIDTH,
  emblemRects,
} from './emblemPixels';
import { PixelArt } from './PixelArt';

export function CompactEmblem() {
  return (
    <PixelArt
      rects={emblemRects}
      width={EMBLEM_ART_WIDTH}
      height={EMBLEM_ART_HEIGHT}
    />
  );
}
