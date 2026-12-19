import { BRAND_COLORS, type PixelRect } from './pixels';

export const ISO_WIDTH = 104;
export const ISO_HEIGHT = 96;

type Grid = (string | null)[][];

function createGrid(): Grid {
  return Array.from({ length: ISO_HEIGHT }, () =>
    Array.from({ length: ISO_WIDTH }, () => null),
  );
}

function plot(grid: Grid, x: number, y: number, color: string) {
  if (x < 0 || y < 0 || x >= ISO_WIDTH || y >= ISO_HEIGHT) return;
  grid[y][x] = color;
}

function fillRect(
  grid: Grid,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  for (let yy = y; yy < y + h; yy += 1) {
    for (let xx = x; xx < x + w; xx += 1) {
      plot(grid, xx, yy, color);
    }
  }
}

function fillDiamond(
  grid: Grid,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
) {
  for (let y = cy - ry; y <= cy + ry; y += 1) {
    const dy = Math.abs(y - cy);
    const half = Math.round((rx * (ry - dy)) / ry);
    for (let x = cx - half; x <= cx + half; x += 1) {
      plot(grid, x, y, color);
    }
  }
}

function paintIf(
  grid: Grid,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  allowed: ReadonlySet<string>,
) {
  for (let yy = y; yy < y + h; yy += 1) {
    for (let xx = x; xx < x + w; xx += 1) {
      if (xx < 0 || yy < 0 || xx >= ISO_WIDTH || yy >= ISO_HEIGHT) continue;
      const current = grid[yy][xx];
      if (current && allowed.has(current)) grid[yy][xx] = color;
    }
  }
}

function sparkle(grid: Grid, x: number, y: number, color: string) {
  fillRect(grid, x, y - 3, 2, 2, color);
  fillRect(grid, x - 3, y, 8, 2, color);
  fillRect(grid, x, y - 3, 2, 8, color);
}

function bolt(grid: Grid, x: number, y: number, color: string) {
  const cells = [
    [2, 0],
    [3, 0],
    [1, 1],
    [2, 1],
    [3, 1],
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
    [2, 3],
    [3, 3],
    [1, 4],
    [2, 4],
    [1, 5],
  ] as const;

  for (const [dx, dy] of cells) {
    plot(grid, x + dx, y + dy, color);
    plot(grid, x + dx + 1, y + dy, color);
  }
}

function cursor(grid: Grid, x: number, y: number, color: string) {
  const cells = [
    [0, 0],
    [0, 1],
    [1, 1],
    [0, 2],
    [2, 2],
    [0, 3],
    [3, 3],
    [0, 4],
    [4, 4],
    [0, 5],
    [1, 5],
    [2, 5],
    [3, 5],
    [4, 5],
    [1, 6],
    [2, 6],
  ] as const;

  for (const [dx, dy] of cells) {
    plot(grid, x + dx, y + dy, color);
  }
}

function drawLid(grid: Grid) {
  const { cream, creamShade, cobalt } = BRAND_COLORS;
  const left = 40;
  const top = 18;
  const width = 34;
  const height = 32;

  for (let row = 0; row < height; row += 1) {
    const shift = Math.round(row * 0.12);
    const x = left + shift;
    fillRect(grid, x, top + row, width, 1, cobalt);
    fillRect(grid, x + 2, top + row, width - 4, 1, cream);
  }

  for (let row = 2; row < height - 2; row += 1) {
    const shift = Math.round(row * 0.12);
    fillRect(grid, left + shift + 5, top + row, width - 10, 1, cobalt);
  }

  for (let i = 0; i < 22; i += 1) {
    const shift = Math.round((7 + i) * 0.12);
    const x = left + 8 + i + shift;
    const y = top + 7 + i;
    for (let t = 0; t < 5; t += 1) {
      const px = x + t;
      if (px < 0 || y < 0 || px >= ISO_WIDTH || y >= ISO_HEIGHT) continue;
      if (grid[y][px] === cobalt) grid[y][px] = cream;
    }
    const highlightY = y + 2;
    const highlightX = x + 6;
    if (
      highlightX >= 0 &&
      highlightY >= 0 &&
      highlightX < ISO_WIDTH &&
      highlightY < ISO_HEIGHT &&
      grid[highlightY][highlightX] === cobalt
    ) {
      grid[highlightY][highlightX] = cream;
    }
  }

  for (let row = 0; row < height; row += 1) {
    const shift = Math.round(row * 0.12);
    const x = left + shift + width;
    fillRect(grid, x, top + row, 5, 1, creamShade);
    fillRect(grid, x + 4, top + row, 2, 1, cobalt);
  }
}

function drawBase(grid: Grid) {
  const { cream, creamShade, creamDeep, cobalt } = BRAND_COLORS;
  const cx = 50;
  const cy = 58;
  const rx = 36;
  const ry = 16;

  fillDiamond(grid, cx, cy, rx, ry, cobalt);
  fillDiamond(grid, cx, cy, rx - 2, ry - 2, cream);
  fillDiamond(grid, cx, cy + 1, rx - 6, ry - 4, cobalt);
  fillDiamond(grid, cx, cy + 1, rx - 8, ry - 5, creamShade);

  const cavity = new Set([creamShade, cream]);
  const slots = [
    { x: cx - 22, y: cy - 4, w: 10, h: 12 },
    { x: cx - 10, y: cy - 4, w: 10, h: 12 },
    { x: cx + 3, y: cy - 3, w: 5, h: 11 },
    { x: cx + 10, y: cy - 3, w: 5, h: 11 },
    { x: cx + 17, y: cy - 3, w: 5, h: 11 },
  ];

  for (const slot of slots) {
    paintIf(grid, slot.x, slot.y, slot.w, slot.h, cobalt, cavity);
    paintIf(
      grid,
      slot.x + 1,
      slot.y + 1,
      slot.w - 2,
      slot.h - 2,
      cream,
      new Set([cobalt]),
    );
    if (slot.w >= 10) {
      paintIf(
        grid,
        slot.x + 3,
        slot.y + 2,
        slot.w - 6,
        3,
        cobalt,
        new Set([cream]),
      );
    }
  }

  for (let x = 0; x < ISO_WIDTH; x += 1) {
    let bottom = -1;
    for (let y = cy - 2; y < ISO_HEIGHT; y += 1) {
      if (grid[y][x]) bottom = y;
    }
    if (bottom < cy) continue;
    for (let depth = 1; depth <= 9; depth += 1) {
      const face = x >= cx ? creamDeep : creamShade;
      plot(grid, x, bottom + depth, depth === 9 ? cobalt : face);
    }
  }
}

function mergeGrid(grid: Grid): PixelRect[] {
  const rects: PixelRect[] = [];

  for (let y = 0; y < ISO_HEIGHT; y += 1) {
    let x = 0;
    while (x < ISO_WIDTH) {
      const fill = grid[y][x];
      if (!fill) {
        x += 1;
        continue;
      }
      let w = 1;
      while (x + w < ISO_WIDTH && grid[y][x + w] === fill) w += 1;
      rects.push({ x, y, w, h: 1, fill });
      x += w;
    }
  }

  return rects;
}

export function createIsometricRects(): PixelRect[] {
  const grid = createGrid();
  drawBase(grid);
  drawLid(grid);
  sparkle(grid, 16, 12, BRAND_COLORS.cream);
  sparkle(grid, 92, 8, BRAND_COLORS.cobalt);
  bolt(grid, 8, 62, BRAND_COLORS.cobalt);
  cursor(grid, 90, 70, BRAND_COLORS.cream);
  return mergeGrid(grid);
}

export const isometricRects = createIsometricRects();
