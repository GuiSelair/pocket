import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ConvertImagePage from '@/app/convert-image/page';
import { AppFrame } from '@/components/layout/AppFrame';
import { createTestImageFile } from '@/features/image/lib/createTestImageFile';
import {
  acceptCurrentImage,
  clearImageStore,
  loadImageSession,
  saveOriginalImage,
} from '@/features/image/lib/imageStore';
import * as convertImageTask from '@/features/image/lib/convertImageTask';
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
    usePathname: () => '/convert-image',
  };
});

function renderConvertPage() {
  return render(
    <AppFrame surface="internal">
      <ConvertImagePage />
    </AppFrame>,
  );
}

async function chooseImage(file: File) {
  const input = screen.getByLabelText(copy.home.convert.chooseImage);
  fireEvent.change(input, { target: { files: [file] } });
}

describe('convert image page', () => {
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

  it('shows pt-BR copy without technical terms or AVIF', async () => {
    renderConvertPage();

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: copy.home.convert.title,
      }),
    ).toBeInTheDocument();
    expect(copy.home.convert.description).toBe('JPG, PNG ou WebP, até 25 MB');
    expect(screen.getByText(copy.home.convert.description)).toBeInTheDocument();
    expect(screen.queryByText(/AVIF/i)).toBeNull();
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });

  it('warns when the file is not a supported image and keeps the page usable', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);

    await chooseImage(createTestImageFile('avif'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.home.convert.unsupportedFile,
    );
    expect(
      screen.getByLabelText(copy.home.convert.chooseImage),
    ).toBeInTheDocument();
  });

  it('warns when the image is larger than 25 MB', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);

    await chooseImage(
      createTestImageFile('jpeg', { size: MAX_IMAGE_BYTES + 1 }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.home.convert.fileTooLarge,
    );
  });

  it('converts a PNG to JPG with default quality and before/after previews', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );

    expect(
      await screen.findByText(copy.home.convert.before),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(copy.home.convert.after),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.convert.jpeg }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('slider', { name: copy.home.convert.qualityLabel }),
    ).toHaveAttribute('aria-valuenow', '85');
    expect(
      screen.getByRole('button', { name: copy.home.convert.download }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/cor de fundo/i)).toBeNull();
    expect(screen.queryByText(/fundo/i)).toBeNull();
  });

  it('hides quality when the output format is PNG', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByRole('slider', {
      name: copy.home.convert.qualityLabel,
    });

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.convert.png }),
    );

    expect(
      screen.queryByRole('slider', { name: copy.home.convert.qualityLabel }),
    ).not.toBeInTheDocument();
  });

  it('shows quality again for JPG and WebP', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );
    await screen.findByRole('button', { name: copy.home.convert.png });

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.convert.png }),
    );
    expect(
      screen.queryByRole('slider', { name: copy.home.convert.qualityLabel }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.convert.webp }),
    );
    expect(
      await screen.findByRole('slider', {
        name: copy.home.convert.qualityLabel,
      }),
    ).toHaveAttribute('aria-valuenow', '85');
  });

  it('discards an unaccepted conversion when a new option is tried', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );
    await screen.findByRole('button', { name: copy.home.convert.download });

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.convert.webp }),
    );
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.size).toBe(2000);
      expect(session?.current.type).toBe('image/png');
    });
  });

  it('downloads with a random suffix and the converted extension', async () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );

    const download = await screen.findByRole('button', {
      name: copy.home.convert.download,
    });
    await waitFor(() => expect(download).toBeEnabled());
    fireEvent.click(download);

    await waitFor(() => expect(click).toHaveBeenCalled());
    const link = click.mock.instances[0] as HTMLAnchorElement;
    expect(link.download).toMatch(/^logo-convert-[0-9a-f]+\.jpg$/);

    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.type).toBe('image/jpeg');
    });
  });

  it('shows the file name beside replace and clear beside download', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    const fileName = await screen.findByText('foto.jpg');
    expect(fileName.tagName).toBe('STRONG');
    expect(screen.getByTestId('file-name-row')).toContainElement(fileName);

    const download = await screen.findByRole('button', {
      name: copy.home.convert.download,
    });
    const clear = screen.getByRole('button', {
      name: copy.home.convert.clearImage,
    });
    expect(download.parentElement).toBe(clear.parentElement);
  });

  it('keeps preview frames at a fixed size so large images stay contained', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );

    const beforeFrame = await screen.findByTestId('before-image-frame');
    const afterFrame = await screen.findByTestId('after-image-frame');
    const beforeImage = screen.getByAltText(copy.home.convert.previewAlt);
    const afterImage = screen.getByAltText(copy.home.convert.resultAlt);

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

  it('shows the skeleton immediately and converts only after 1 second', async () => {
    const convertSpy = vi.spyOn(convertImageTask, 'convertImageInWorker');
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );
    await screen.findByTestId('after-preview-card');
    const callsAfterUpload = convertSpy.mock.calls.length;

    vi.useFakeTimers();
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.convert.webp }),
    );
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();
    expect(convertSpy.mock.calls.length).toBe(callsAfterUpload);

    await vi.advanceTimersByTimeAsync(999);
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();
    expect(convertSpy.mock.calls.length).toBe(callsAfterUpload);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(convertSpy).toHaveBeenCalled();
    expect(convertSpy.mock.calls.at(-1)?.[0].format).toBe('webp');
    vi.useRealTimers();
  });

  it('does not offer a shortcut to compress after converting', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );
    await screen.findByRole('button', { name: copy.home.convert.download });

    expect(
      screen.queryByRole('link', { name: /Continuar em Comprimir imagem/i }),
    ).not.toBeInTheDocument();
  });

  it('stores the converted file name as the current image name', async () => {
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'logo.png', size: 2000 }),
    );

    const download = await screen.findByRole('button', {
      name: copy.home.convert.download,
    });
    await waitFor(() => expect(download).toBeEnabled());
    fireEvent.click(download);

    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.original.name).toBe('logo.png');
      expect(session?.current.name).toBe('logo.jpg');
      expect(session?.current.type).toBe('image/jpeg');
    });
  });

  it('asks how to continue when a saved image is still valid', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );
    await acceptCurrentImage(
      createTestImageFile('jpeg', { name: 'capa.jpg', size: 900 }),
      'capa.jpg',
    );

    renderConvertPage();

    expect(await screen.findByText('capa.jpg')).toBeInTheDocument();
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
    expect(
      screen.queryByRole('button', { name: copy.home.convert.download }),
    ).not.toBeInTheDocument();
  });

  it('loads the last accepted image when continuing with the current image', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );
    await acceptCurrentImage(
      createTestImageFile('jpeg', { name: 'capa.jpg', size: 900 }),
      'capa.jpg',
    );

    renderConvertPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );

    expect(await screen.findByText('900 B')).toBeInTheDocument();
    expect(screen.queryByText('1,5 KB')).not.toBeInTheDocument();
    expect(await screen.findByText('capa.jpg')).toBeInTheDocument();
    expect(screen.queryByText('capa.webp')).not.toBeInTheDocument();
  });

  it('loads the original image when going back to the original', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );
    await acceptCurrentImage(
      createTestImageFile('jpeg', { name: 'capa.jpg', size: 900 }),
      'capa.jpg',
    );

    renderConvertPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.useOriginal,
      }),
    );

    expect(await screen.findByText('1,5 KB')).toBeInTheDocument();
    expect(await screen.findByText('capa.webp')).toBeInTheDocument();
    expect(screen.queryByText('capa.jpg')).not.toBeInTheDocument();
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.size).toBe(1500);
    });
  });

  it('lets the user pick another image from the continuity prompt', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );

    renderConvertPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.chooseAnother,
      }),
    );

    expect(
      screen.getByLabelText(copy.home.convert.chooseImage),
    ).toBeInTheDocument();
    expect(screen.queryByText('capa.webp')).not.toBeInTheDocument();
    await chooseImage(
      createTestImageFile('png', { name: 'nova.png', size: 800 }),
    );
    expect(await screen.findByText('nova.png')).toBeInTheDocument();
  });

  it('asks for a new upload when the saved image has expired', async () => {
    await saveOriginalImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 1200 }),
    );
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 24 * 60 * 60 * 1000 + 1);

    renderConvertPage();

    expect(
      await screen.findByLabelText(copy.home.convert.chooseImage),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    ).not.toBeInTheDocument();
    expect(await loadImageSession()).toBeNull();
  });

  it('tracks an accepted image and its download as categories', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);
    await chooseImage(
      createTestImageFile('png', { name: 'secreto.png', size: 2000 }),
    );

    const download = await screen.findByRole('button', {
      name: copy.home.convert.download,
    });
    await waitFor(() => expect(download).toBeEnabled());
    fireEvent.click(download);

    expect(vi.mocked(trackToolRun).mock.calls).toEqual([
      [{ action: 'upload', inputType: 'image/png', inputBytes: 2000 }],
    ]);
    expect(trackToolDownload).toHaveBeenCalledExactlyOnceWith({
      inputType: 'image/png',
      inputBytes: 2000,
      outputType: 'image/jpeg',
      outputBytes: expect.any(Number),
      quality: 85,
    });
  });

  it('tracks continuing with a saved image', async () => {
    await saveOriginalImage(createTestImageFile('jpeg', { size: 2000 }));
    renderConvertPage();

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
    vi.spyOn(convertImageTask, 'convertImageInWorker').mockRejectedValue(
      new Error('x'),
    );
    renderConvertPage();
    await screen.findByLabelText(copy.home.convert.chooseImage);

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
