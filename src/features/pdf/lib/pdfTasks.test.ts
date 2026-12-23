import { PDFDocument } from '@cantoo/pdf-lib';
import { describe, expect, it } from 'vitest';

import { createTestPdfFile } from './createTestPdfFile';
import { compressPdfTask, inspectPdfTask, mergePdfTask } from './pdfTasks';

async function bytesOf(options: Parameters<typeof createTestPdfFile>[0]) {
  return (await createTestPdfFile(options)).arrayBuffer();
}

describe('PDF tasks', () => {
  it('counts the pages of a valid file', async () => {
    const bytes = await bytesOf({ widths: [200, 210] });

    await expect(inspectPdfTask({ bytes })).resolves.toEqual({
      status: 'ok',
      pageCount: 2,
    });
  });

  it.each([
    ['an open password', { userPassword: 'segredo', ownerPassword: 'dono' }],
    ['only a permissions password', { ownerPassword: 'dono' }],
  ])('marks a file with %s as protected', async (_, passwords) => {
    const bytes = await bytesOf(passwords);

    await expect(inspectPdfTask({ bytes })).resolves.toEqual({
      status: 'protected',
    });
  });

  it('marks a damaged file as invalid', async () => {
    const bytes = new TextEncoder().encode('%PDF-1.7\nlixo').buffer;

    await expect(inspectPdfTask({ bytes })).resolves.toEqual({
      status: 'invalid',
    });
  });

  it('merges only the listed pages, in the listed order', async () => {
    const files = [
      await bytesOf({ widths: [200, 210, 220] }),
      await bytesOf({ widths: [300, 310] }),
    ];

    const { bytes } = await mergePdfTask({
      files,
      pages: [
        { fileIndex: 1, pageIndex: 1 },
        { fileIndex: 0, pageIndex: 2 },
        { fileIndex: 1, pageIndex: 0 },
        { fileIndex: 0, pageIndex: 0 },
      ],
    });

    const merged = await PDFDocument.load(new Uint8Array(bytes));
    expect(merged.getPages().map((page) => page.getWidth())).toEqual([
      310, 220, 300, 200,
    ]);
  });

  it('compresses a PDF through the shared task', async () => {
    const bytes = await bytesOf({ widths: [200] });
    const result = await compressPdfTask({ bytes });
    expect(['ok', 'unchanged']).toContain(result.status);
  });
});
