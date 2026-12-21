import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import EditImagePage from '@/app/edit-image/page';
import { AppFrame } from '@/components/layout/AppFrame';
import { createTestImageFile } from '@/features/image/lib/createTestImageFile';
import {
  IMAGE_TTL_MS,
  acceptCurrentImage,
  clearImageStore,
  loadImageSession,
  saveOriginalImage,
} from '@/features/image/lib/imageStore';
import { MAX_IMAGE_BYTES } from '@/features/image/lib/validateImageFile';
import { getMessages } from '@/i18n';
import { catalogTools, getReadyCatalogTools } from '@/tools/registry';

const copy = getMessages();
const forbiddenTerms =
  /WASM|WebAssembly|Web Workers|main thread|backend|datasets/i;

function renderEditPage() {
  return render(
    <AppFrame surface="internal">
      <EditImagePage />
    </AppFrame>,
  );
}

async function chooseImage(file: File) {
  const input = screen.getByLabelText(copy.home.edit.chooseImage);
  fireEvent.change(input, { target: { files: [file] } });
}

async function uploadAndOpenEditor(
  file = createTestImageFile('jpeg', { name: 'foto.jpg', size: 2000 }),
) {
  renderEditPage();
  await screen.findByLabelText(copy.home.edit.chooseImage);
  await chooseImage(file);
  await screen.findByRole('button', { name: copy.home.edit.apply });
  await screen.findByTestId('edit-preview');
}

describe('edit image page', () => {
  beforeEach(async () => {
    await clearImageStore();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(globalThis, 'createImageBitmap').mockResolvedValue({
      width: 400,
      height: 200,
      close() {},
    } as ImageBitmap);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 200,
      right: 400,
      width: 400,
      height: 200,
      toJSON() {},
    });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await clearImageStore();
    vi.restoreAllMocks();
  });

  it('shows pt-BR copy without technical terms', async () => {
    renderEditPage();

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: copy.home.edit.title,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.home.edit.description)).toBeInTheDocument();
    expect(copy.home.edit.description).toBe('JPG, PNG ou WebP, até 25 MB');
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });

  it('warns when the file is not a supported image and keeps the page usable', async () => {
    renderEditPage();
    await screen.findByLabelText(copy.home.edit.chooseImage);

    await chooseImage(createTestImageFile('pdf'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.home.edit.unsupportedFile,
    );
    expect(
      screen.getByLabelText(copy.home.edit.chooseImage),
    ).toBeInTheDocument();
  });

  it('warns when the image is larger than 25 MB', async () => {
    renderEditPage();
    await screen.findByLabelText(copy.home.edit.chooseImage);

    await chooseImage(
      createTestImageFile('jpeg', { size: MAX_IMAGE_BYTES + 1 }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.home.edit.fileTooLarge,
    );
  });

  it('offers free crop and the ready ratios', async () => {
    await uploadAndOpenEditor();

    expect(
      screen.getByRole('button', { name: copy.home.edit.cropFree }),
    ).toBeInTheDocument();
    for (const ratio of ['1:1', '16:9', '4:3', '9:16', '4:5']) {
      expect(screen.getByRole('button', { name: ratio })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('button', { name: '1:1' }));
    const crop = screen.getByTestId('crop-box');
    const width = Number(crop.getAttribute('data-crop-width'));
    const height = Number(crop.getAttribute('data-crop-height'));
    expect((width * 400) / (height * 200)).toBeCloseTo(1, 5);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.cropFree }),
    );
    fireEvent.pointerDown(screen.getByTestId('crop-handle-se'), {
      clientX: 200,
      clientY: 100,
    });
    fireEvent.pointerMove(screen.getByTestId('crop-stage'), {
      clientX: 120,
      clientY: 80,
    });
    fireEvent.pointerUp(screen.getByTestId('crop-stage'));

    const freeWidth = Number(
      screen.getByTestId('crop-box').getAttribute('data-crop-width'),
    );
    const freeHeight = Number(
      screen.getByTestId('crop-box').getAttribute('data-crop-height'),
    );
    expect(freeWidth).toBeLessThan(1);
    expect(freeHeight).toBeLessThan(1);
    expect((freeWidth * 400) / (freeHeight * 200)).not.toBeCloseTo(1, 2);
  });

  it('rotates and mirrors the image in preview', async () => {
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateLeft }),
    );
    expect(screen.getByTestId('edit-draft-state')).toHaveAttribute(
      'data-rotation',
      '270',
    );

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    expect(screen.getByTestId('edit-draft-state')).toHaveAttribute(
      'data-rotation',
      '90',
    );

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.flipHorizontal }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.flipVertical }),
    );
    expect(screen.getByTestId('edit-draft-state')).toHaveAttribute(
      'data-flip-horizontal',
      'true',
    );
    expect(screen.getByTestId('edit-draft-state')).toHaveAttribute(
      'data-flip-vertical',
      'true',
    );
  });

  it('resizes with pixel inputs, a proportion lock and the five presets', async () => {
    await uploadAndOpenEditor();

    const width = screen.getByLabelText(copy.home.edit.widthLabel);
    const height = screen.getByLabelText(copy.home.edit.heightLabel);
    expect(width).toHaveValue(400);
    expect(height).toHaveValue(200);

    fireEvent.change(width, { target: { value: '200' } });
    expect(height).toHaveValue(100);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.lockRatio }),
    );
    fireEvent.change(width, { target: { value: '180' } });
    expect(height).toHaveValue(100);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.presetWeb }),
    );
    expect(width).toHaveValue(800);
    expect(height).toHaveValue(400);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.presetInstagram }),
    );
    expect(width).toHaveValue(1080);
    expect(height).toHaveValue(1080);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.presetStories }),
    );
    expect(width).toHaveValue(1080);
    expect(height).toHaveValue(1920);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.presetYoutube }),
    );
    expect(width).toHaveValue(1280);
    expect(height).toHaveValue(720);

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.presetFullHd }),
    );
    expect(width).toHaveValue(1920);
    expect(height).toHaveValue(1080);
  });

  it('saves edits only after Aplicar and discards an unapplied draft', async () => {
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.isCurrentOriginal).toBe(true);
      expect(session?.current.size).toBe(2000);
    });

    const apply = screen.getByRole('button', { name: copy.home.edit.apply });
    await waitFor(() => expect(apply).toBeEnabled());
    fireEvent.click(apply);
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.isCurrentOriginal).toBe(false);
    });
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: copy.home.edit.apply }),
      ).toBeDisabled(),
    );

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateLeft }),
    );
    const accepted = await loadImageSession();
    renderEditPage();
    await screen.findByRole('button', {
      name: copy.home.continuity.continueCurrent,
    });
    const restored = await loadImageSession();
    expect(restored?.current.size).toBe(accepted?.current.size);
    expect(restored?.isCurrentOriginal).toBe(false);
  });

  it('restores the original image after an accepted change', async () => {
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

    renderEditPage();
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );
    await screen.findByRole('button', { name: copy.home.edit.apply });

    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.edit.restoreOriginal,
      }),
    );

    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.isCurrentOriginal).toBe(true);
      expect(session?.current.size).toBe(2000);
    });
  });

  it('asks how to continue when a saved image is still valid', async () => {
    await saveOriginalImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 1500 }),
    );
    await acceptCurrentImage(
      createTestImageFile('webp', { name: 'capa.webp', size: 900 }),
    );

    renderEditPage();

    expect(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: copy.home.continuity.restoreOriginal,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: copy.home.continuity.chooseAnother,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(copy.home.continuity.previewAlt),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );
    expect(
      await screen.findByRole('button', { name: copy.home.edit.apply }),
    ).toBeInTheDocument();
    expect(await screen.findByText('capa.webp')).toBeInTheDocument();
    const session = await loadImageSession();
    expect(session?.current.size).toBe(900);
  });

  it('asks for a new upload when the saved image has expired', async () => {
    await saveOriginalImage(createTestImageFile('jpeg', { name: 'foto.jpg' }));
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + IMAGE_TTL_MS + 1);

    renderEditPage();

    expect(
      await screen.findByLabelText(copy.home.edit.chooseImage),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    ).not.toBeInTheDocument();
  });

  it('downloads with a random suffix after an applied edit', async () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    const apply = screen.getByRole('button', { name: copy.home.edit.apply });
    await waitFor(() => expect(apply).toBeEnabled());
    fireEvent.click(apply);
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.isCurrentOriginal).toBe(false);
    });
    const download = await screen.findByRole('button', {
      name: copy.home.edit.download,
    });
    fireEvent.click(download);

    await waitFor(() => expect(click).toHaveBeenCalled());
    const link = click.mock.instances[0] as HTMLAnchorElement;
    expect(link.download).toMatch(/^foto-edit-[0-9a-f]+\.jpg$/);
  });

  it('offers shortcuts to the other active image tools', async () => {
    await uploadAndOpenEditor();

    const related = getReadyCatalogTools(catalogTools).filter(
      (tool) => tool.href !== '/edit-image',
    );
    expect(related.length).toBeGreaterThan(0);
    for (const tool of related) {
      expect(
        screen.getByRole('link', {
          name: copy.home.catalog.tools[tool.id].title,
        }),
      ).toHaveAttribute('href', tool.href);
    }
    expect(
      screen.queryByRole('link', { name: copy.home.edit.title }),
    ).not.toBeInTheDocument();
  });

  it('shows the file name beside replace and clear beside download', async () => {
    await uploadAndOpenEditor();

    const fileName = screen.getByText('foto.jpg');
    expect(fileName.tagName).toBe('STRONG');
    expect(screen.getByTestId('file-name-row')).toContainElement(fileName);
    expect(
      screen.getByRole('button', { name: copy.home.edit.replaceImage }),
    ).toBeInTheDocument();

    const download = screen.getByRole('button', {
      name: copy.home.edit.download,
    });
    const clear = screen.getByRole('button', {
      name: copy.home.edit.clearImage,
    });
    expect(download.parentElement).toBe(clear.parentElement);
  });
});
