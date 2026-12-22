export const COLOR_FILTERS = [
  'original',
  'blackAndWhite',
  'sepia',
  'vivid',
  'cool',
  'warm',
  'vintage',
] as const;

export const ADJUSTMENT_KEYS = [
  'brightness',
  'contrast',
  'saturation',
] as const;

export const ADJUSTMENT_LIMIT = 100;

export type ColorFilter = (typeof COLOR_FILTERS)[number];
export type AdjustmentKey = (typeof ADJUSTMENT_KEYS)[number];

export type ColorSettings = Record<AdjustmentKey, number> & {
  filter: ColorFilter;
};

export const NEUTRAL_COLOR: ColorSettings = {
  filter: 'original',
  brightness: 0,
  contrast: 0,
  saturation: 0,
};

/** Rows for red, green and blue: three channel weights plus a 0–1 offset. */
type Transform = number[][];

const IDENTITY: Transform = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
];

function channels(red: number, green: number, blue: number): Transform {
  return [
    [red, 0, 0, 0],
    [0, green, 0, 0],
    [0, 0, blue, 0],
  ];
}

function brightness(amount: number) {
  return channels(amount, amount, amount);
}

function contrast(amount: number) {
  const offset = 0.5 - 0.5 * amount;
  return channels(amount, amount, amount).map((row) => [
    ...row.slice(0, 3),
    offset,
  ]);
}

// Saturation and sepia weights come from the CSS Filter Effects specification.
function saturate(amount: number): Transform {
  return [
    [0.213 + 0.787 * amount, 0.715 - 0.715 * amount, 0.072 - 0.072 * amount, 0],
    [0.213 - 0.213 * amount, 0.715 + 0.285 * amount, 0.072 - 0.072 * amount, 0],
    [0.213 - 0.213 * amount, 0.715 - 0.715 * amount, 0.072 + 0.928 * amount, 0],
  ];
}

function sepia(amount: number): Transform {
  const rest = 1 - amount;
  return [
    [0.393 + 0.607 * rest, 0.769 - 0.769 * rest, 0.189 - 0.189 * rest, 0],
    [0.349 - 0.349 * rest, 0.686 + 0.314 * rest, 0.168 - 0.168 * rest, 0],
    [0.272 - 0.272 * rest, 0.534 - 0.534 * rest, 0.131 + 0.869 * rest, 0],
  ];
}

const FILTER_STEPS: Record<ColorFilter, Transform[]> = {
  original: [],
  blackAndWhite: [saturate(0)],
  sepia: [sepia(1)],
  vivid: [saturate(1.4), contrast(1.1)],
  cool: [channels(0.9, 1, 1.12)],
  warm: [channels(1.12, 1.02, 0.88)],
  vintage: [sepia(0.4), contrast(0.9), channels(1.05, 1, 0.92)],
};

function chain(first: Transform, next: Transform): Transform {
  return next.map((row) =>
    [0, 1, 2, 3].map(
      (column) =>
        row[0] * first[0][column] +
        row[1] * first[1][column] +
        row[2] * first[2][column] +
        (column === 3 ? row[3] : 0),
    ),
  );
}

export function hasAdjustments(color: ColorSettings) {
  return ADJUSTMENT_KEYS.some((key) => color[key] !== 0);
}

export function isSameColor(first: ColorSettings, second: ColorSettings) {
  return (
    first.filter === second.filter &&
    ADJUSTMENT_KEYS.every((key) => first[key] === second[key])
  );
}

export function isNeutralColor(color: ColorSettings) {
  return isSameColor(color, NEUTRAL_COLOR);
}

/** Returns the 4×5 matrix in the layout used by SVG `feColorMatrix`. */
export function buildColorMatrix(color: ColorSettings) {
  const factor = (value: number) => 1 + value / ADJUSTMENT_LIMIT;
  const [red, green, blue] = [
    ...FILTER_STEPS[color.filter],
    brightness(factor(color.brightness)),
    contrast(factor(color.contrast)),
    saturate(factor(color.saturation)),
  ].reduce(chain, IDENTITY);

  return [red, green, blue]
    .flatMap(([r, g, b, offset]) => [r, g, b, 0, offset])
    .concat([0, 0, 0, 1, 0]);
}

export function applyColorMatrix(pixels: Uint8ClampedArray, matrix: number[]) {
  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];

    for (let channel = 0; channel < 3; channel += 1) {
      const row = channel * 5;
      pixels[index + channel] =
        matrix[row] * red +
        matrix[row + 1] * green +
        matrix[row + 2] * blue +
        matrix[row + 4] * 255;
    }
  }
}
