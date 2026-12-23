import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import CompressImagePage from '@/app/compress-image/page';
import { AppFrame } from '@/components/layout/AppFrame';
import { createTestImageFile } from '@/features/image/lib/createTestImageFile';
import {
  acceptCurrentImage,
  clearImageStore,
  loadImageSession,
  saveOriginalImage,
} from '@/features/image/lib/imageStore';
import * as compressImageTask from '@/features/image/lib/compressImageTask';
import { formatFileSize } from '@/features/image/lib/formatFileSize';
import { MAX_IMAGE_BYTES } from '@/features/image/lib/validateImageFile';
import { getMessages } from '@/i18n';
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';

const copy = getMessages();
const forbiddenTerms =
  /WASM|WebAssembly|Web Workers|main thread|backend|datasets/i;

vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/analytics')>()),
  trackToolRun: vi.fn(),
  trackToolDownload: vi.fn(),
  trackToolError: vi.fn(),
}));

vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>();
  return {
    ...actual,
    usePathname: () => '/compress-image',
  };
});

function renderCompressPage() {
  return render(
    <AppFrame surface="internal">
      <CompressImagePage />
    </AppFrame>,
  );
}

async function chooseImage(file: File) {
  const input = screen.getByLabelText(copy.home.compress.chooseImage);
  fireEvent.change(input, { target: { files: [file] } });
}

describe('compress image page', () => {
  beforeEach(async () => {
    await clearImageStore();
    vi.mocked(trackToolRun).mockClear();
    vi.mocked(trackToolDownload).mockClear();
    vi.mocked(trackToolError).mockClear();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(async () => {
    vi.useRealTimers();
    await clearImageStore();
    vi.restoreAllMocks();
  });

  it('shows pt-BR copy without technical terms', async () => {
    renderCompressPage();

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: copy.home.compress.title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(copy.home.compress.description),
    ).toBeInTheDocument();
    expect(copy.home.compress.description).toBe('JPG, PNG ou WebP, até 25 MB');
    expect(
      screen.queryByText('JPG, PNG ou WebP, até 25 MB. Uma imagem por vez.'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Sua imagem fica neste aparelho por 1 dia.'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });

  it('warns when the file is not a supported image and keeps the page usable', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);

    await chooseImage(createTestImageFile('pdf'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.home.compress.unsupportedFile,
    );
    expect(
      screen.getByLabelText(copy.home.compress.chooseImage),
    ).toBeInTheDocument();
  });

  it('warns when the image is larger than 25 MB', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);

    await chooseImage(
      createTestImageFile('jpeg', { size: MAX_IMAGE_BYTES + 1 }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.home.compress.fileTooLarge,
    );
  });

  it('compresses a JPG with default quality and before/after sizes', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);

    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );

    expect(
      await screen.findByText(copy.home.compress.before),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(copy.home.compress.after),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '80');
    expect(await screen.findByText('2 KB')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.compress.download }),
    ).toBeInTheDocument();
  });

  it('lets the shortcuts change quality between 10 and 100', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(createTestImageFile('png', { size: 2000 }));
    await screen.findByRole('slider', {
      name: copy.home.compress.qualityLabel,
    });

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.lighter }),
    );
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '40');

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.balanced }),
    );
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '80');

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.highQuality }),
    );
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '95');
  });

  it('warns when the compressed result is larger than the original', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(createTestImageFile('png', { size: 12 }));

    const warning = await screen.findByRole('alert');
    expect(warning).toHaveTextContent(copy.home.compress.largerResult);
    expect(await screen.findByText(/maior \(\+/)).toBeInTheDocument();
  });

  it('shows the saved size next to the reduction percentage', async () => {
    const originalSize = Math.round(2.3 * 1024 * 1024);
    const resultSize = Math.round(originalSize * 0.99);
    vi.spyOn(compressImageTask, 'compressImageInWorker').mockResolvedValue({
      bytes: new Uint8Array(resultSize).buffer,
      type: 'image/jpeg',
      size: resultSize,
    });

    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: originalSize }),
    );

    const badge = await screen.findByTestId('compression-badge');
    expect(badge).toHaveTextContent(
      `1% menor (-${formatFileSize(originalSize - resultSize)})`,
    );
    expect(screen.getByTestId('after-preview-card')).toContainElement(badge);
    expect(screen.getByTestId('after-image-frame')).toContainElement(badge);
    expect(badge).toHaveStyle({ position: 'absolute' });
    expect(screen.getAllByText('2,3 MB')).toHaveLength(2);
  });

  it('shows the same-size label without a delta', async () => {
    vi.spyOn(compressImageTask, 'compressImageInWorker').mockResolvedValue({
      bytes: new Uint8Array(2000).buffer,
      type: 'image/jpeg',
      size: 2000,
    });

    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );

    expect(
      await screen.findByText(copy.home.compress.sameSize),
    ).toBeInTheDocument();
    expect(screen.queryByText(/menor \(-/)).not.toBeInTheDocument();
  });

  it('discards an unaccepted attempt when a new quality is tried', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByRole('button', { name: copy.home.compress.download });

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.lighter }),
    );
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.size).toBe(2000);
    });
  });

  it('does not offer going back to the original after an accepted change', async () => {
    const original = createTestImageFile('jpeg', {
      name: 'foto.jpg',
      size: 2000,
    });
    const accepted = createTestImageFile('jpeg', {
      name: 'foto.jpg',
      size: 800,
    });
    await saveOriginalImage(original);
    await acceptCurrentImage(accepted);

    renderCompressPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );

    expect(
      await screen.findByRole('button', { name: copy.home.compress.download }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'Voltar para a imagem original',
      }),
    ).not.toBeInTheDocument();
  });

  it('downloads with a random suffix and accepts the current result', async () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );

    const download = await screen.findByRole('button', {
      name: copy.home.compress.download,
    });
    await waitFor(() => expect(download).toBeEnabled());
    fireEvent.click(download);

    await waitFor(() => expect(click).toHaveBeenCalled());
    const link = click.mock.instances[0] as HTMLAnchorElement;
    expect(link.download).toMatch(/^foto-compress-[0-9a-f]+\.jpg$/);

    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.size).not.toBe(2000);
    });
  });

  it('asks how to continue when a saved image is still valid', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );

    renderCompressPage();

    expect(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.continuity.useOriginal }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.continuity.chooseAnother }),
    ).toBeInTheDocument();
  });

  it('hides the saved file name after choosing another image', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );

    renderCompressPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.chooseAnother,
      }),
    );

    expect(
      screen.getByRole('button', { name: copy.home.compress.chooseImage }),
    ).toBeInTheDocument();
    expect(screen.queryByText('capa.webp')).not.toBeInTheDocument();
  });

  it('restores the saved image after choosing to continue', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );

    renderCompressPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );

    const restoredName = await screen.findByText('capa.webp');
    expect(restoredName.tagName).toBe('STRONG');
    expect(screen.getByTestId('file-name-row')).toContainElement(restoredName);
    expect(
      screen.getByRole('button', { name: copy.home.compress.replaceImage }),
    ).toBeInTheDocument();
  });

  it('shows the altered file name when continuing with the current image', async () => {
    await saveOriginalImage(
      createTestImageFile('png', { name: 'logo.png', size: 1500 }),
    );
    await acceptCurrentImage(
      createTestImageFile('jpeg', { name: 'logo.jpg', size: 900 }),
      'logo.jpg',
    );

    renderCompressPage();
    expect(await screen.findByText('logo.jpg')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );

    expect(await screen.findByText('logo.jpg')).toBeInTheDocument();
    expect(screen.queryByText('logo.png')).not.toBeInTheDocument();
  });

  it('shows the original file name when going back to the original image', async () => {
    await saveOriginalImage(
      createTestImageFile('png', { name: 'logo.png', size: 1500 }),
    );
    await acceptCurrentImage(
      createTestImageFile('jpeg', { name: 'logo.jpg', size: 900 }),
      'logo.jpg',
    );

    renderCompressPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.useOriginal,
      }),
    );

    expect(await screen.findByText('logo.png')).toBeInTheDocument();
    expect(screen.queryByText('logo.jpg')).not.toBeInTheDocument();
  });

  it('does not offer a shortcut to convert after compressing', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByRole('button', { name: copy.home.compress.download });

    expect(
      screen.queryByRole('link', { name: /Continuar em Converter imagem/i }),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('a[href="/convert-image"]'),
    ).toBeInTheDocument();
  });

  it('clears the loaded image and returns to the initial upload state', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    const fileName = await screen.findByText('foto.jpg');
    expect(fileName.tagName).toBe('STRONG');
    expect(
      screen.getByRole('button', { name: copy.home.compress.replaceImage })
        .parentElement,
    ).toBe(screen.getByTestId('file-name-row'));
    expect(screen.getByTestId('file-name-row')).toContainElement(fileName);

    const download = screen.getByRole('button', {
      name: copy.home.compress.download,
    });
    const clear = screen.getByRole('button', {
      name: copy.home.compress.clearImage,
    });
    expect(download.parentElement).toBe(clear.parentElement);
    fireEvent.click(clear);

    await waitFor(async () => {
      expect(await loadImageSession()).toBeNull();
    });
    expect(
      screen.getByRole('button', { name: copy.home.compress.chooseImage }),
    ).toBeInTheDocument();
    expect(screen.queryByText('foto.jpg')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).not.toBeInTheDocument();
  });

  it('shows the skeleton immediately and compresses only after 1 second', async () => {
    const compressSpy = vi.spyOn(compressImageTask, 'compressImageInWorker');
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByRole('button', { name: copy.home.compress.download });
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: copy.home.compress.download }),
      ).toBeEnabled(),
    );
    const callsAfterUpload = compressSpy.mock.calls.length;

    vi.useFakeTimers();
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.lighter }),
    );
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();
    expect(compressSpy.mock.calls.length).toBe(callsAfterUpload);

    await vi.advanceTimersByTimeAsync(999);
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();
    expect(compressSpy.mock.calls.length).toBe(callsAfterUpload);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.highQuality }),
    );
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '95');
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(999);
    expect(compressSpy.mock.calls.length).toBe(callsAfterUpload);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(compressSpy).toHaveBeenCalled();
    expect(compressSpy.mock.calls.at(-1)?.[0].quality).toBe(95);
    vi.useRealTimers();
  });

  it('restores the current result when quality returns before the debounce ends', async () => {
    const compressSpy = vi.spyOn(compressImageTask, 'compressImageInWorker');
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByTestId('after-preview-card');
    const callsAfterUpload = compressSpy.mock.calls.length;

    vi.useFakeTimers();
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.lighter }),
    );
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.balanced }),
    );
    expect(
      screen.getByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '80');
    expect(screen.queryByTestId('preview-skeleton')).not.toBeInTheDocument();
    expect(screen.getByTestId('after-preview-card')).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(compressSpy.mock.calls.length).toBe(callsAfterUpload);
    expect(screen.queryByTestId('preview-skeleton')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('does not keep the skeleton when the active quality preset is clicked again', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByTestId('after-preview-card');

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.balanced }),
    );

    expect(screen.queryByTestId('preview-skeleton')).not.toBeInTheDocument();
    expect(screen.getByTestId('after-preview-card')).toBeInTheDocument();
  });

  it('replaces the whole Depois box with a skeleton of the same height', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    const afterCard = await screen.findByTestId('after-preview-card');
    const loadedHeight = afterCard.getBoundingClientRect().height;

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.lighter }),
    );
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();

    const skeleton = screen.getByTestId('preview-skeleton');
    expect(skeleton).toHaveAttribute('data-testid', 'preview-skeleton');
    expect(screen.queryByTestId('after-preview-card')).not.toBeInTheDocument();
    expect(
      screen.queryByText(copy.home.compress.after),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.compress.download }),
    ).toBeInTheDocument();
    expect(skeleton.getBoundingClientRect().height).toBe(loadedHeight);
    expect(screen.getByTestId('before-preview-card').style.height).toBe(
      skeleton.style.height,
    );
  });

  it('keeps preview frames at a fixed size so large images stay contained', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );

    const beforeFrame = await screen.findByTestId('before-image-frame');
    const afterFrame = await screen.findByTestId('after-image-frame');
    const beforeImage = screen.getByAltText(copy.home.compress.previewAlt);
    const afterImage = screen.getByAltText(copy.home.compress.resultAlt);

    expect(beforeFrame).toHaveStyle({
      overflow: 'hidden',
      position: 'relative',
    });
    expect(afterFrame).toHaveStyle({
      overflow: 'hidden',
      position: 'relative',
    });
    expect(beforeFrame.style.height).toBe(afterFrame.style.height);
    expect(beforeImage).toHaveStyle({
      maxWidth: '100%',
      maxHeight: '260px',
      objectFit: 'contain',
    });
    expect(afterImage).toHaveStyle({
      maxWidth: '100%',
      maxHeight: '260px',
      objectFit: 'contain',
    });
  });

  it('tracks an accepted image and its download as categories', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'secreto.jpg', size: 2000 }),
    );

    const download = await screen.findByRole('button', {
      name: copy.home.compress.download,
    });
    await waitFor(() => expect(download).toBeEnabled());
    fireEvent.click(download);

    expect(vi.mocked(trackToolRun).mock.calls).toEqual([
      [{ action: 'upload', inputType: 'image/jpeg', inputBytes: 2000 }],
    ]);
    expect(trackToolDownload).toHaveBeenCalledExactlyOnceWith({
      inputType: 'image/jpeg',
      inputBytes: 2000,
      outputType: 'image/jpeg',
      outputBytes: expect.any(Number),
      quality: 80,
    });
  });

  it('tracks continuing with a saved image', async () => {
    await saveOriginalImage(createTestImageFile('jpeg', { size: 2000 }));
    renderCompressPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );

    await waitFor(() =>
      expect(trackToolRun).toHaveBeenCalledExactlyOnceWith({
        action: 'continue_current',
        inputType: 'image/jpeg',
        inputBytes: 2000,
      }),
    );
  });

  it('tracks a refused file and a failed task', async () => {
    vi.spyOn(compressImageTask, 'compressImageInWorker').mockRejectedValue(
      new Error('x'),
    );
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);

    await chooseImage(createTestImageFile('pdf'));
    await waitFor(() =>
      expect(trackToolError).toHaveBeenCalledWith('unsupported'),
    );

    await chooseImage(createTestImageFile('jpeg', { size: 2000 }));
    await waitFor(() =>
      expect(trackToolError).toHaveBeenCalledWith('processing'),
    );
    expect(trackToolError).toHaveBeenCalledTimes(2);
  });
});
