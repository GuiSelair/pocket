import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
import { MAX_IMAGE_BYTES } from '@/features/image/lib/validateImageFile';
import { getMessages } from '@/i18n';

const copy = getMessages();
const forbiddenTerms =
  /WASM|WebAssembly|Web Workers|main thread|backend|datasets/i;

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
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(async () => {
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
    expect(screen.getByText(copy.home.compress.after)).toBeInTheDocument();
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

  it('offers going back to the original after an accepted change', async () => {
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

    expect(
      await screen.findByRole('button', { name: copy.home.compress.revert }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.revert }),
    );

    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.size).toBe(original.size);
    });
    expect(
      screen.queryByRole('button', { name: copy.home.compress.revert }),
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
    expect(link.download).toMatch(/^foto-comprimida-[a-z0-9]{5}\.jpg$/);

    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.current.size).not.toBe(2000);
    });
  });

  it('restores the saved image after the page is opened again', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );

    renderCompressPage();

    expect(
      await screen.findByText(
        copy.home.compress.fileNameLabel.replace('{name}', 'capa.webp'),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.compress.replaceImage }),
    ).toBeInTheDocument();
  });

  it('clears the loaded image and returns to the initial upload state', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByText(
      copy.home.compress.fileNameLabel.replace('{name}', 'foto.jpg'),
    );

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.clearImage }),
    );

    await waitFor(async () => {
      expect(await loadImageSession()).toBeNull();
    });
    expect(
      screen.getByRole('button', { name: copy.home.compress.chooseImage }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        copy.home.compress.fileNameLabel.replace('{name}', 'foto.jpg'),
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('slider', { name: copy.home.compress.qualityLabel }),
    ).not.toBeInTheDocument();
  });

  it('keeps preview space with skeletons instead of a processing message', async () => {
    renderCompressPage();
    await screen.findByLabelText(copy.home.compress.chooseImage);
    await chooseImage(
      createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
    );
    await screen.findByText('2 KB');

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.compress.lighter }),
    );

    expect(
      screen.queryByText('Preparando sua imagem...'),
    ).not.toBeInTheDocument();
    expect(await screen.findAllByTestId('preview-skeleton')).not.toHaveLength(
      0,
    );
    await waitFor(() => {
      expect(screen.queryByTestId('preview-skeleton')).not.toBeInTheDocument();
    });
  });
});
