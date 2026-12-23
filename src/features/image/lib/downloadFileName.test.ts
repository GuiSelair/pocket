import { describe, expect, it } from 'vitest';

import {
  buildCompressedDownloadName,
  buildCompressedPdfDownloadName,
  buildConvertedDownloadName,
  buildEditedDownloadName,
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

describe('buildCompressedPdfDownloadName', () => {
  it('adds a compress suffix and keeps the PDF extension', () => {
    expect(buildCompressedPdfDownloadName('ata.pdf')).toMatch(
      /^ata-compress-[0-9a-f]+\.pdf$/,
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

describe('buildEditedDownloadName', () => {
  it('adds an edit suffix and keeps the original extension', () => {
    const jpeg = buildEditedDownloadName('foto.jpg', 'image/jpeg');
    const png = buildEditedDownloadName('logo.png', 'image/png');
    const webp = buildEditedDownloadName('capa.webp', 'image/webp');

    expect(jpeg).toMatch(/^foto-edit-[0-9a-f]+\.jpg$/);
    expect(png).toMatch(/^logo-edit-[0-9a-f]+\.png$/);
    expect(webp).toMatch(/^capa-edit-[0-9a-f]+\.webp$/);
  });
});

describe('buildStoredImageName', () => {
  it('keeps the base name and uses the current image extension', () => {
    expect(buildStoredImageName('logo.png', 'image/jpeg')).toBe('logo.jpg');
    expect(buildStoredImageName('foto.jpg', 'image/webp')).toBe('foto.webp');
    expect(buildStoredImageName('capa.webp', 'image/png')).toBe('capa.png');
  });
});
