import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ConvertImagePage from '@/app/convert-image/page';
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
  await screen.findByRole('tab', { name: copy.home.edit.cropLabel });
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

  it('separates crop and resize into tabs and keeps preview visible', async () => {
    await uploadAndOpenEditor();

    expect(
      screen.getByRole('tab', { name: copy.home.edit.cropLabel }),
    ).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('tab', { name: copy.home.edit.resizeLabel }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('edit-preview')).toBeInTheDocument();
    expect(screen.queryByText('Aplicar')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', {
        name: copy.home.catalog.tools['compress-image'].title,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Post Instagram 1080×1080'),
    ).not.toBeInTheDocument();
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
    fireEvent.pointerMove(window, {
      clientX: 120,
      clientY: 80,
    });
    fireEvent.pointerUp(window);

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

  it('uses resize cursors on crop edges and a move cursor inside', async () => {
    await uploadAndOpenEditor();

    expect(screen.getByTestId('crop-box')).toHaveStyle({ cursor: 'move' });
    expect(screen.getByTestId('crop-handle-e')).toHaveStyle({
      cursor: 'ew-resize',
    });
    expect(screen.getByTestId('crop-handle-n')).toHaveStyle({
      cursor: 'ns-resize',
    });
    expect(screen.getByTestId('crop-handle-se')).toHaveStyle({
      cursor: 'nwse-resize',
    });
    expect(screen.getByTestId('crop-handle-ne')).toHaveStyle({
      cursor: 'nesw-resize',
    });
    expect(screen.getByTestId('crop-handle-mark-se')).toBeInTheDocument();
    expect(screen.getByTestId('crop-stage')).toHaveStyle({ height: '320px' });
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

  it('resizes with pixel inputs and a proportion lock', async () => {
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('tab', { name: copy.home.edit.resizeLabel }),
    );

    const width = await screen.findByLabelText(copy.home.edit.widthLabel);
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

    fireEvent.change(width, { target: { value: '9000' } });
    expect(width).toHaveValue(4096);
    expect(height).toHaveValue(100);
    expect(screen.getByRole('alert')).toHaveTextContent(
      copy.home.edit.resizeTooLarge,
    );

    fireEvent.change(width, { target: { value: '' } });
    expect(width).toHaveValue(null);
    fireEvent.change(width, { target: { value: '300' } });
    expect(width).toHaveValue(300);
    expect(height).toHaveValue(100);
  });

  it('debounces preview processing after an edit action', async () => {
    await uploadAndOpenEditor();
    await screen.findByTestId('edit-preview');

    vi.useFakeTimers();
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();
    expect(screen.getByTestId('edit-preview')).toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(399);
    expect(screen.getByTestId('preview-skeleton')).toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(1);
    vi.useRealTimers();
    expect(await screen.findByTestId('edit-preview')).toBeInTheDocument();
  });

  it('keeps the edited preview as the current image without download', async () => {
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.isCurrentOriginal).toBe(false);
      expect(session?.current.size).not.toBe(2000);
      expect(session?.original.size).toBe(2000);
    });
  });

  it('offers the edited image when continuing in another image tool', async () => {
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    await waitFor(async () => {
      const session = await loadImageSession();
      expect(session?.isCurrentOriginal).toBe(false);
    });
    const edited = await loadImageSession();

    render(
      <AppFrame surface="internal">
        <ConvertImagePage />
      </AppFrame>,
    );
    fireEvent.click(
      await screen.findByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );

    expect(
      await screen.findByRole('button', { name: copy.home.convert.download }),
    ).toBeInTheDocument();
    const continued = await loadImageSession();
    expect(continued?.current.size).toBe(edited?.current.size);
    expect(continued?.isCurrentOriginal).toBe(false);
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
    await screen.findByRole('tab', { name: copy.home.edit.cropLabel });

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
        name: copy.home.continuity.useOriginal,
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
      await screen.findByRole('tab', { name: copy.home.edit.cropLabel }),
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

  it('downloads with a random suffix', async () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    await uploadAndOpenEditor();

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.rotateRight }),
    );
    const download = await screen.findByRole('button', {
      name: copy.home.edit.download,
    });
    await waitFor(() => expect(download).toBeEnabled());
    fireEvent.click(download);

    await waitFor(() => expect(click).toHaveBeenCalled());
    const link = click.mock.instances[0] as HTMLAnchorElement;
    expect(link.download).toMatch(/^foto-edit-[0-9a-f]+\.jpg$/);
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
    expect(screen.getByTestId('preview-actions')).toContainElement(download);
    expect(screen.getByTestId('preview-actions')).toHaveStyle({
      justifyContent: 'flex-end',
    });
    expect(
      screen.getByRole('button', { name: copy.home.edit.original }),
    ).toBeInTheDocument();
  });

  it('keeps the original file size in the preview when nothing was edited', async () => {
    await uploadAndOpenEditor(
      createTestImageFile('png', { name: 'arte.png', size: 188000 }),
    );

    expect(await screen.findAllByText('184 KB')).toHaveLength(2);
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.edit.original }),
    );
    expect(screen.getByTestId('preview-preview-card')).toHaveTextContent(
      '184 KB',
    );
    expect(screen.getByTestId('current-preview-card')).toHaveTextContent(
      '184 KB',
    );
  });
});
