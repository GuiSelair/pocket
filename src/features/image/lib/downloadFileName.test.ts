import { describe, expect, it } from 'vitest';

import { buildCompressedDownloadName } from './downloadFileName';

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
