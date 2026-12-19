import type { PixelRect } from './pixels';

interface PixelArtProps {
  rects: readonly PixelRect[];
  width: number;
  height: number;
  label?: string;
}

export function PixelArt({ rects, width, height, label }: PixelArtProps) {
  const decorative = !label;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      shapeRendering="crispEdges"
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={label}
      focusable="false"
      style={{ imageRendering: 'pixelated', display: 'block', height: 'auto' }}
    >
      {rects.map((rect) => (
        <rect
          key={`${rect.x}-${rect.y}-${rect.w}-${rect.fill}`}
          x={rect.x}
          y={rect.y}
          width={rect.w}
          height={rect.h}
          fill={rect.fill}
        />
      ))}
    </svg>
  );
}
