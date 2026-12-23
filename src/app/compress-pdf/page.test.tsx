import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import CompressPdfPage from '@/app/compress-pdf/page';
import { AppFrame } from '@/components/layout/AppFrame';
import * as downloads from '@/features/image/lib/downloadFileName';
import { createTestPdfFile } from '@/features/pdf/lib/createTestPdfFile';
import * as compressPdfTaskModule from '@/features/pdf/lib/compressPdfTask';
import { MAX_PDF_BYTES } from '@/features/pdf/lib/pdfLimits';
import { formatFileSize } from '@/features/image/lib/formatFileSize';
import { getMessages } from '@/i18n';
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';

const copy = getMessages().home.compressPdf;
const forbiddenTerms =
  /WASM|WebAssembly|Web Workers|main thread|backend|datasets/i;

vi.mock('@/features/pdf/lib/renderPdfThumbnails', () => ({
  renderPdfThumbnails: vi.fn(async ({ onThumbnail }) => {
    onThumbnail(0, new Blob(['preview'], { type: 'image/png' }));
  }),
}));

vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/analytics')>()),
  trackToolRun: vi.fn(),
  trackToolDownload: vi.fn(),
  trackToolError: vi.fn(),
}));

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/compress-pdf',
}));

function renderCompressPage() {
  return render(
    <AppFrame surface="internal">
      <CompressPdfPage />
    </AppFrame>,
  );
}

function chooseFile(file: File) {
  fireEvent.change(
    screen.getByLabelText(copy.chooseFile, { selector: 'input' }),
    {
      target: { files: [file] },
    },
  );
}

describe('compress PDF page', () => {
  beforeEach(() => {
    vi.mocked(trackToolRun).mockClear();
    vi.mocked(trackToolDownload).mockClear();
    vi.mocked(trackToolError).mockClear();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows pt-BR copy without technical terms', () => {
    renderCompressPage();

    expect(
      screen.getByRole('heading', { level: 1, name: copy.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.description)).toBeInTheDocument();
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });

  it('warns when the file is larger than 20 MB', async () => {
    renderCompressPage();
    chooseFile(new File([new Uint8Array(MAX_PDF_BYTES + 1)], 'grande.pdf'));

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.tooLarge);
    expect(trackToolError).toHaveBeenCalledWith('too-large');
    expect(
      screen.queryByRole('button', { name: copy.download }),
    ).not.toBeInTheDocument();
  });

  it('warns when the file is not a PDF', async () => {
    renderCompressPage();
    chooseFile(new File(['not a pdf'], 'notes.pdf'));

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.invalid);
    expect(trackToolError).toHaveBeenCalledWith('unsupported');
  });

  it('warns when the PDF is protected by a password', async () => {
    renderCompressPage();
    chooseFile(
      await createTestPdfFile({
        name: 'segredo.pdf',
        userPassword: 'segredo',
        ownerPassword: 'dono',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.protected);
    expect(
      screen.queryByRole('button', { name: copy.download }),
    ).not.toBeInTheDocument();
  });

  it('offers download only when the compressed file is smaller', async () => {
    const download = vi
      .spyOn(downloads, 'downloadBlob')
      .mockImplementation(() => {});
    const file = await createTestPdfFile({ name: 'ata.pdf' });
    vi.spyOn(compressPdfTaskModule, 'compressPdfInWorker').mockResolvedValue({
      status: 'ok',
      bytes: new Uint8Array([1, 2, 3]).buffer,
      originalSize: file.size,
      resultSize: 3,
      pageCount: 1,
    });
    renderCompressPage();
    chooseFile(file);

    const badge = await screen.findByTestId('compression-badge');
    expect(badge).toHaveTextContent(
      `${Math.round(((file.size - 3) / file.size) * 100)}% menor (-${formatFileSize(file.size - 3)})`,
    );
    expect(screen.getByTestId('after-preview-card')).toContainElement(badge);
    expect(screen.getByTestId('after-pdf-frame')).toContainElement(badge);

    const downloadButton = await screen.findByRole('button', {
      name: copy.download,
    });
    expect(downloadButton).toBeEnabled();
    fireEvent.click(downloadButton);

    await waitFor(() => expect(download).toHaveBeenCalled());
    expect(download.mock.calls[0]?.[1]).toMatch(
      /^ata-compress-[0-9a-f]{6}\.pdf$/,
    );
    expect(trackToolDownload).toHaveBeenCalled();
  });

  it('warns and skips download when the result is not smaller', async () => {
    const download = vi
      .spyOn(downloads, 'downloadBlob')
      .mockImplementation(() => {});
    const file = await createTestPdfFile({ name: 'ata.pdf' });
    vi.spyOn(compressPdfTaskModule, 'compressPdfInWorker').mockResolvedValue({
      status: 'unchanged',
      bytes: new Uint8Array(file.size + 20).buffer,
      originalSize: file.size,
      resultSize: file.size + 20,
      pageCount: 1,
    });
    renderCompressPage();
    chooseFile(file);

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.notSmaller);
    expect(await screen.findByTestId('compression-badge')).toHaveTextContent(
      /maior \(\+/,
    );
    expect(screen.getByRole('button', { name: copy.download })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: copy.download }));
    expect(download).not.toHaveBeenCalled();
  });
});
