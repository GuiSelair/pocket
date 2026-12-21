const JPEG_BYTES = Uint8Array.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);

const PNG_BYTES = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

const WEBP_BYTES = Uint8Array.from([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

const AVIF_BYTES = Uint8Array.from([
  0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
]);

export type TestImageKind = 'jpeg' | 'png' | 'webp' | 'avif' | 'pdf';

const KIND_META: Record<
  TestImageKind,
  { bytes: Uint8Array; type: string; extension: string }
> = {
  jpeg: { bytes: JPEG_BYTES, type: 'image/jpeg', extension: 'jpg' },
  png: { bytes: PNG_BYTES, type: 'image/png', extension: 'png' },
  webp: { bytes: WEBP_BYTES, type: 'image/webp', extension: 'webp' },
  avif: { bytes: AVIF_BYTES, type: 'image/avif', extension: 'avif' },
  pdf: {
    bytes: Uint8Array.from([0x25, 0x50, 0x44, 0x46]),
    type: 'application/pdf',
    extension: 'pdf',
  },
};

export function createTestImageFile(
  kind: TestImageKind,
  options: { name?: string; size?: number } = {},
) {
  const meta = KIND_META[kind];
  const size = options.size ?? meta.bytes.byteLength;
  const bytes = new Uint8Array(size);
  bytes.set(meta.bytes.subarray(0, Math.min(meta.bytes.byteLength, size)));
  const name = options.name ?? `foto.${meta.extension}`;
  return new File([bytes], name, { type: meta.type });
}
