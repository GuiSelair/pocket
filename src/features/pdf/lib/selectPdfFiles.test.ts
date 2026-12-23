import { describe, expect, it, vi } from 'vitest';

import type { InspectPdfTaskResult } from './inspectPdfTask';
import { MAX_PDF_BYTES } from './pdfLimits';
import { selectPdfFiles } from './selectPdfFiles';

function pdf(name: string, size = 16) {
  const bytes = new Uint8Array(size);
  bytes.set(new TextEncoder().encode('%PDF-1.7'));
  return new File([bytes], name, { type: 'application/pdf' });
}

function inspectAs(result: InspectPdfTaskResult) {
  return vi.fn(async () => result);
}

const inspectOk = inspectAs({ status: 'ok', pageCount: 2 });
const names = (list: { name: string }[]) => list.map((file) => file.name);

describe('selectPdfFiles', () => {
  it('accepts three files and refuses the fourth', async () => {
    const selection = await selectPdfFiles(
      [pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf'), pdf('d.pdf')],
      0,
      inspectOk,
    );

    expect(names(selection.accepted)).toEqual(['a.pdf', 'b.pdf', 'c.pdf']);
    expect(selection.rejected).toEqual([{ name: 'd.pdf', reason: 'tooMany' }]);
  });

  it('counts the files already on the screen', async () => {
    const selection = await selectPdfFiles(
      [pdf('c.pdf'), pdf('d.pdf')],
      2,
      inspectOk,
    );

    expect(names(selection.accepted)).toEqual(['c.pdf']);
    expect(names(selection.rejected)).toEqual(['d.pdf']);
  });

  it('accepts exactly 20 MB and refuses one byte more', async () => {
    const selection = await selectPdfFiles(
      [pdf('limit.pdf', MAX_PDF_BYTES), pdf('over.pdf', MAX_PDF_BYTES + 1)],
      0,
      inspectOk,
    );

    expect(names(selection.accepted)).toEqual(['limit.pdf']);
    expect(selection.rejected).toEqual([
      { name: 'over.pdf', reason: 'tooLarge' },
    ]);
  });

  it('does not give a slot to a refused file', async () => {
    const selection = await selectPdfFiles(
      [
        new File(['not a pdf'], 'notes.pdf'),
        pdf('a.pdf'),
        pdf('b.pdf'),
        pdf('c.pdf'),
      ],
      0,
      inspectOk,
    );

    expect(selection.accepted).toHaveLength(3);
    expect(selection.rejected).toEqual([
      { name: 'notes.pdf', reason: 'invalid' },
    ]);
  });

  it.each(['protected', 'invalid'] as const)(
    'refuses a file inspected as %s',
    async (status) => {
      const selection = await selectPdfFiles(
        [pdf('a.pdf')],
        0,
        inspectAs({ status }),
      );

      expect(selection.rejected).toEqual([{ name: 'a.pdf', reason: status }]);
    },
  );

  it('reports a file that could not be read', async () => {
    const selection = await selectPdfFiles([pdf('a.pdf')], 0, () =>
      Promise.reject(new Error('timeout')),
    );

    expect(selection.rejected).toEqual([{ name: 'a.pdf', reason: 'failed' }]);
  });
});
