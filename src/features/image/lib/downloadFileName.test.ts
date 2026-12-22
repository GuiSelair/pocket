import { describe, expect, it } from 'vitest';

import {
  buildCompressedDownloadName,
  buildConvertedDownloadName,
  buildStoredImageName,
} from './downloadFileName';

describe('buildCompressedDownloadName', () => {
  it('adds a random suffix and keeps the original extension', () => {
    const jpeg = buildCompressedDownloadName('foto.jpg', 'image/jpeg');
    const png = buildCompressedDownloadName('logo.png', 'image/png');
    const webp = buildCompressedDownloadName('capa.webp', 'image/webp');

    expect(jpeg).toMatch(/^foto-compress-[0-9a-f]+\.jpg$/);
    expect(png).toMatch(/^logo-compress-[0-9a-f]+\.png$/);
    expect(webp).toMatch(/^capa-compress-[0-9a-f]+\.webp$/);
    expect(jpeg).not.toBe(
      buildCompressedDownloadName('foto.jpg', 'image/jpeg'),
    );
  });
});

describe('buildConvertedDownloadName', () => {
  it('adds a random suffix and uses the converted extension', () => {
    const jpeg = buildConvertedDownloadName('logo.png', 'image/jpeg');
    const png = buildConvertedDownloadName('foto.jpg', 'image/png');
    const webp = buildConvertedDownloadName('capa.webp', 'image/webp');

    expect(jpeg).toMatch(/^logo-convert-[0-9a-f]+\.jpg$/);
    expect(png).toMatch(/^foto-convert-[0-9a-f]+\.png$/);
    expect(webp).toMatch(/^capa-convert-[0-9a-f]+\.webp$/);
  });
});

describe('buildStoredImageName', () => {
  it('keeps the base name and uses the current image extension', () => {
    expect(buildStoredImageName('logo.png', 'image/jpeg')).toBe('logo.jpg');
    expect(buildStoredImageName('foto.jpg', 'image/webp')).toBe('foto.webp');
    expect(buildStoredImageName('capa.webp', 'image/png')).toBe('capa.png');
  });
});
