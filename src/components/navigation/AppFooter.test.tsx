import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getMessages } from '@/i18n';
import { trackOutboundClick } from '@/lib/analytics';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AppFooter } from './AppFooter';

vi.mock('@/lib/analytics', () => ({ trackOutboundClick: vi.fn() }));

describe('AppFooter', () => {
  it('tracks the click on the GitHub link', () => {
    renderWithProviders(<AppFooter />);

    fireEvent.click(
      screen.getByRole('link', {
        name: getMessages().internalFooter.githubLabel,
      }),
    );

    expect(trackOutboundClick).toHaveBeenCalledExactlyOnceWith('github');
  });
});
