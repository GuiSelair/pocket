import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createTestImageFile } from '@/features/image/lib/createTestImageFile';
import { getMessages } from '@/i18n';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ImageContinuityPrompt } from './ImageContinuityPrompt';

const copy = getMessages();
const forbiddenTerms =
  /WASM|WebAssembly|Web Workers|main thread|backend|datasets/i;

describe('ImageContinuityPrompt', () => {
  it('shows the saved preview and the three continuity choices', () => {
    const onContinueCurrent = vi.fn();
    const onUseOriginal = vi.fn();
    const onChooseAnother = vi.fn();
    const previewUrl = 'blob:saved-preview';
    const file = createTestImageFile('png', { name: 'logo.png', size: 1200 });

    renderWithProviders(
      <ImageContinuityPrompt
        previewUrl={previewUrl}
        fileName={file.name}
        onContinueCurrent={onContinueCurrent}
        onUseOriginal={onUseOriginal}
        onChooseAnother={onChooseAnother}
      />,
    );

    expect(
      screen.getByRole('heading', { name: copy.home.continuity.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(copy.home.continuity.previewAlt),
    ).toHaveAttribute('src', previewUrl);
    expect(screen.getByText('logo.png').tagName).toBe('STRONG');

    fireEvent.click(
      screen.getByRole('button', {
        name: copy.home.continuity.continueCurrent,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.continuity.useOriginal }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.continuity.chooseAnother }),
    );

    expect(onContinueCurrent).toHaveBeenCalledTimes(1);
    expect(onUseOriginal).toHaveBeenCalledTimes(1);
    expect(onChooseAnother).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });
});
