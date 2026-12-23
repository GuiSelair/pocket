import { PDFDocument } from '@cantoo/pdf-lib';
import { describe, expect, it, vi } from 'vitest';

import { compressPdf } from './compressPdf';
import { createTestPdfFile } from './createTestPdfFile';

vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({
  getDocument: () => {
    throw new Error('rasterize unavailable');
  },
  GlobalWorkerOptions: { workerSrc: '' },
}));

async function textPdfWithoutObjectStreams() {
  const document = await PDFDocument.create();
  for (let index = 0; index < 20; index += 1) {
    const page = document.addPage([595, 842]);
    page.drawText(`Pocket compress test page ${index}`, {
      x: 50,
      y: 800,
      size: 18,
    });
  }
  return document.save({ useObjectStreams: false });
}

describe('compressPdf', () => {
  it('rewrites a text PDF into a smaller file', async () => {
    const original = await textPdfWithoutObjectStreams();
    const result = await compressPdf({ bytes: original.buffer.slice(0) });

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.resultSize).toBeLessThan(result.originalSize);
    const compressed = await PDFDocument.load(new Uint8Array(result.bytes));
    expect(compressed.getPageCount()).toBe(20);
  });

  it('marks a tiny rewritten PDF as unchanged when it does not shrink', async () => {
    const file = await createTestPdfFile();
    const bytes = await file.arrayBuffer();
    const result = await compressPdf({ bytes });

    expect(['ok', 'unchanged']).toContain(result.status);
    if (result.status === 'ok') {
      expect(result.resultSize).toBeLessThan(result.originalSize);
    }
    if (result.status === 'unchanged') {
      expect(result.resultSize).toBeGreaterThanOrEqual(result.originalSize);
    }
  });

  it.each([
    ['an open password', { userPassword: 'segredo', ownerPassword: 'dono' }],
    ['only a permissions password', { ownerPassword: 'dono' }],
  ])('refuses a file with %s', async (_, passwords) => {
    const file = await createTestPdfFile(passwords);
    await expect(
      compressPdf({ bytes: await file.arrayBuffer() }),
    ).resolves.toEqual({ status: 'protected' });
  });

  it('refuses a damaged file', async () => {
    const bytes = new TextEncoder().encode('%PDF-1.7\nlixo').buffer;
    await expect(compressPdf({ bytes })).resolves.toEqual({
      status: 'invalid',
    });
  });
});
