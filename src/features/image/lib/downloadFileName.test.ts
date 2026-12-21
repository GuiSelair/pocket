import { describe, expect, it } from 'vitest';

import {
  buildCompressedDownloadName,
  buildEditedDownloadName,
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
