import {
  BRAND_COLORS,
  rowsToRects,
  svgFromRects,
  type PixelRect,
} from './pixels';

const emblemColors: Record<string, string> = {
  C: BRAND_COLORS.cream,
  S: BRAND_COLORS.creamShade,
  '#': BRAND_COLORS.cobalt,
};

export const emblemRows = [
  '.....CCCCCCCCCCCCCCCCCC.....',
  '....####################....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....##CCCCCCCCCCCC##CC##....',
  '....##CCCCCCCCCCC####C##....',
  '....##CCCCCCCCCCCC##CC##....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....##CCCCCCCCCCCCCCCC##....',
  '....####################....',
  '......################......',
  '............................',
  '.##########################.',
  '.##SSSSSSSSSSSSSSSSSSSSSS##.',
  '.##S####################S##.',
  '.##S#CC##CC#CCCCCC#C##C#S##.',
  '.##S#CC##CC#CCCCCC#C##C#S##.',
  '.##S#CC##CC#CCCCCC#C##C#S##.',
  '.##S######C#CC##CC#C##C#S##.',
  '.##S#CC##CC#CC##CC#C##C#S##.',
  '.##S#CC##CC#CC##CC#C##C#S##.',
  '.##S#CC##CC#CC##CC#C##C#S##.',
  '.##S#CC##CC#CC##CC#C##C#S##.',
  '.##S#CC##CC#CCCCCC#C##C#S##.',
  '.##S#CC##CC#CCCCCC#S##S#S##.',
  '.##S####################S##.',
  '.##SSSSSSSSSSSSSSSSSSSSSS##.',
  '.##########################.',
  '..########################..',
] as const;

export const EMBLEM_ART_WIDTH = emblemRows[0].length;
export const EMBLEM_ART_HEIGHT = emblemRows.length;
export const EMBLEM_ICON_SIZE = 40;
export const EMBLEM_ICON_OFFSET_X = Math.floor(
  (EMBLEM_ICON_SIZE - EMBLEM_ART_WIDTH) / 2,
);
export const EMBLEM_ICON_OFFSET_Y = Math.floor(
  (EMBLEM_ICON_SIZE - EMBLEM_ART_HEIGHT) / 2,
);

export const emblemRects: PixelRect[] = rowsToRects(emblemRows, emblemColors);

export const emblemIconSvg = svgFromRects(
  rowsToRects(
    emblemRows,
    emblemColors,
    EMBLEM_ICON_OFFSET_X,
    EMBLEM_ICON_OFFSET_Y,
  ),
  EMBLEM_ICON_SIZE,
  EMBLEM_ICON_SIZE,
  { background: BRAND_COLORS.pink },
);
