import { PDFDocument } from '@cantoo/pdf-lib';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MergePdfPage from '@/app/merge-pdf/page';
import { AppFrame } from '@/components/layout/AppFrame';
import * as downloads from '@/features/image/lib/downloadFileName';
import { createTestPdfFile } from '@/features/pdf/lib/createTestPdfFile';
import * as mergePdfTaskModule from '@/features/pdf/lib/mergePdfTask';
import { MAX_PDF_BYTES } from '@/features/pdf/lib/pdfLimits';
import { renderPdfThumbnails } from '@/features/pdf/lib/renderPdfThumbnails';
import { getMessages } from '@/i18n';
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';

const copy = getMessages().home.mergePdf;

vi.mock('@/features/pdf/lib/renderPdfThumbnails', () => ({
  renderPdfThumbnails: vi.fn(async () => {}),
}));

vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/analytics')>()),
  trackToolRun: vi.fn(),
  trackToolDownload: vi.fn(),
  trackToolError: vi.fn(),
}));

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/merge-pdf',
}));

function renderMergePage() {
  return render(
    <AppFrame surface="internal">
      <MergePdfPage />
    </AppFrame>,
  );
}

function chooseFiles(...files: File[]) {
  fireEvent.change(
    screen.getByLabelText(copy.chooseFiles, { selector: 'input' }),
    {
      target: { files },
    },
  );
}

function pageLabel(
  position: number,
  total: number,
  name: string,
  page: number,
) {
  return copy.pageLabel
    .replace('{position}', String(position))
    .replace('{total}', String(total))
    .replace('{name}', name)
    .replace('{page}', String(page));
}

function actionButton(template: string, position: number) {
  return screen.getByRole('button', {
    name: template.replace('{position}', String(position)),
  });
}

function mergeButton() {
  return screen.getByRole('button', { name: copy.merge });
}

function pageItems() {
  return [...document.querySelectorAll('li[data-page-id]')];
}

async function chooseTwoFiles() {
  chooseFiles(
    await createTestPdfFile({ name: 'a.pdf', widths: [200, 210] }),
    await createTestPdfFile({ name: 'b.pdf', widths: [300] }),
  );
  await screen.findByRole('button', { name: pageLabel(3, 3, 'b.pdf', 1) });
}

describe('merge PDF page', () => {
  beforeEach(() => {
    vi.mocked(trackToolRun).mockClear();
    vi.mocked(trackToolDownload).mockClear();
    vi.mocked(trackToolError).mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the tool copy and no merge button before a selection', () => {
    renderMergePage();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Juntar PDF' }),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.description)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: copy.merge }),
    ).not.toBeInTheDocument();
  });

  it('alerts about a password-protected file and keeps the valid ones', async () => {
    renderMergePage();

    chooseFiles(
      await createTestPdfFile({ name: 'aberto.pdf' }),
      await createTestPdfFile({
        name: 'segredo.pdf',
        userPassword: 'segredo',
        ownerPassword: 'dono',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      `${copy.rejected.protected}segredo.pdf`,
    );
    expect(pageItems()).toHaveLength(1);
    expect(mergeButton()).toBeDisabled();
    expect(trackToolError).toHaveBeenCalledWith('unsupported');
  });

  it('refuses a large file and a fourth file with their reasons', async () => {
    renderMergePage();

    chooseFiles(
      new File([new Uint8Array(MAX_PDF_BYTES + 1)], 'grande.pdf'),
      await createTestPdfFile({ name: 'a.pdf' }),
      await createTestPdfFile({ name: 'b.pdf' }),
      await createTestPdfFile({ name: 'c.pdf' }),
      await createTestPdfFile({ name: 'd.pdf' }),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      copy.rejectedTitle.many.replace('{count}', '2'),
    );
    expect(alert).toHaveTextContent(`${copy.rejected.tooLarge}grande.pdf`);
    expect(alert).toHaveTextContent(`${copy.rejected.tooMany}d.pdf`);
    expect(pageItems()).toHaveLength(3);
    expect(trackToolRun).toHaveBeenCalledTimes(3);
  });

  it('states each rejection reason once', async () => {
    renderMergePage();

    chooseFiles(
      ...(await Promise.all(
        ['a', 'b', 'c', 'd', 'e'].map((name) =>
          createTestPdfFile({ name: `${name}.pdf` }),
        ),
      )),
    );

    const alert = await screen.findByRole('alert');
    expect(within(alert).getAllByText(copy.rejected.tooMany)).toHaveLength(1);
    expect(
      within(alert)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['d.pdf', 'e.pdf']);
  });

  it('replaces the skeleton with a message when a preview fails', async () => {
    vi.mocked(renderPdfThumbnails).mockImplementationOnce(
      async ({ onThumbnail }) => onThumbnail(0, null),
    );
    renderMergePage();

    chooseFiles(await createTestPdfFile({ name: 'a.pdf' }));

    expect(await screen.findByText(copy.previewFailed)).toBeInTheDocument();
    expect(document.querySelector('.chakra-skeleton')).not.toBeInTheDocument();
  });

  it('moves pages across files with the buttons and keeps focus', async () => {
    renderMergePage();
    await chooseTwoFiles();

    const moveBefore = actionButton(copy.moveBefore, 3);
    moveBefore.focus();
    fireEvent.click(moveBefore);

    expect(
      screen.getByRole('button', { name: pageLabel(2, 3, 'b.pdf', 1) }),
    ).toBeInTheDocument();
    expect(actionButton(copy.moveBefore, 2)).toHaveFocus();
    expect(actionButton(copy.moveBefore, 1)).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('deletes a page, keeps focus and frees the slot of an emptied file', async () => {
    renderMergePage();
    await chooseTwoFiles();

    fireEvent.click(actionButton(copy.remove, 1));
    expect(pageItems()).toHaveLength(2);
    expect(actionButton(copy.remove, 1)).toHaveFocus();
    expect(mergeButton()).toBeEnabled();

    fireEvent.click(actionButton(copy.remove, 2));
    const files = screen.getByRole('list', { name: copy.filesLabel });
    expect(within(files).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText(copy.needTwoFiles)).toBeInTheDocument();
    expect(mergeButton()).toBeDisabled();

    fireEvent.click(actionButton(copy.remove, 1));
    expect(
      screen.getByRole('button', { name: copy.chooseFiles }),
    ).toHaveFocus();
  });

  it('downloads the remaining pages in the chosen order', async () => {
    const download = vi
      .spyOn(downloads, 'downloadBlob')
      .mockImplementation(() => {});
    renderMergePage();
    await chooseTwoFiles();

    fireEvent.click(actionButton(copy.moveBefore, 3));
    fireEvent.click(actionButton(copy.remove, 3));
    fireEvent.click(mergeButton());

    await waitFor(() => expect(download).toHaveBeenCalled());
    const [blob, fileName] = download.mock.calls[0];
    expect(fileName).toMatch(/^a-merge-[0-9a-f]{6}\.pdf$/);
    const merged = await PDFDocument.load(await blob.arrayBuffer());
    expect(merged.getPages().map((page) => page.getWidth())).toEqual([
      200, 300,
    ]);
    expect(trackToolDownload).toHaveBeenCalledWith(
      expect.objectContaining({ outputType: 'application/pdf' }),
    );
  });

  it('keeps the order and shows an error when merging fails', async () => {
    vi.spyOn(mergePdfTaskModule, 'mergePdfInWorker').mockRejectedValue(
      new Error('boom'),
    );
    renderMergePage();
    await chooseTwoFiles();

    fireEvent.click(mergeButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.mergeError);
    expect(pageItems()).toHaveLength(3);
    expect(mergeButton()).toBeEnabled();
    expect(trackToolError).toHaveBeenCalledWith('processing');
  });

  it('clears files, pages and alerts', async () => {
    renderMergePage();
    await chooseTwoFiles();

    fireEvent.click(screen.getByRole('button', { name: copy.clear }));

    expect(pageItems()).toHaveLength(0);
    expect(
      screen.queryByRole('button', { name: copy.clear }),
    ).not.toBeInTheDocument();
  });
});
