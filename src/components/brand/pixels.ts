export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

export const BRAND_COLORS = {
  pink: '#FC3B7F',
  cream: '#FEF1CF',
  creamShade: '#E7D3A6',
  creamDeep: '#CDB57E',
  cobalt: '#0032A8',
} as const;

export function rowsToRects(
  rows: readonly string[],
  colors: Record<string, string>,
  offsetX = 0,
  offsetY = 0,
): PixelRect[] {
  const width = rows[0]?.length ?? 0;
  const rects: PixelRect[] = [];

  rows.forEach((row, y) => {
    if (row.length !== width) {
      throw new Error(
        `Pixel row ${y} has ${row.length} cells, expected ${width}`,
      );
    }

    let x = 0;
    while (x < row.length) {
      const token = row[x];
      const fill = token ? colors[token] : undefined;
      if (!fill) {
        x += 1;
        continue;
      }

      let w = 1;
      while (row[x + w] === token) w += 1;
      rects.push({
        x: x + offsetX,
        y: y + offsetY,
        w,
        h: 1,
        fill,
      });
      x += w;
    }
  });

  return rects;
}

export function svgFromRects(
  rects: readonly PixelRect[],
  width: number,
  height: number,
  options?: { background?: string },
): string {
  const background = options?.background
    ? `<rect width="${width}" height="${height}" fill="${options.background}"/>`
    : '';
  const body = rects
    .map(
      (rect) =>
        `<rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" fill="${rect.fill}"/>`,
    )
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `shape-rendering="crispEdges">${background}${body}</svg>\n`
  );
}
