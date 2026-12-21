import { describe, expect, it } from 'vitest';

import { buildCompressedDownloadName } from './downloadFileName';

describe('buildCompressedDownloadName', () => {
  it('adds a random suffix and keeps the original extension', () => {
    const jpeg = buildCompressedDownloadName('foto.jpg', 'image/jpeg');
    const png = buildCompressedDownloadName('logo.png', 'image/png');
    const webp = buildCompressedDownloadName('capa.webp', 'image/webp');

    expect(jpeg).toMatch(/^foto-comprimida-[a-z0-9]{5}\.jpg$/);
    expect(png).toMatch(/^logo-comprimida-[a-z0-9]{5}\.png$/);
    expect(webp).toMatch(/^capa-comprimida-[a-z0-9]{5}\.webp$/);
    expect(jpeg).not.toBe(
      buildCompressedDownloadName('foto.jpg', 'image/jpeg'),
    );
  });
});
