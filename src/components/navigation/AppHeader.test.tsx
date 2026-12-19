import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppFrame } from '@/components/layout/AppFrame';
import { surfaceFromPath } from '@/components/layout/surfaceFromPath';
import { getMessages } from '@/i18n';

const copy = getMessages();

describe('internal header', () => {
  it('maps only the home path to the headerless surface', () => {
    expect(surfaceFromPath('/')).toBe('home');
    expect(surfaceFromPath('/ferramentas')).toBe('internal');
  });

  it('shows the compact emblem without the Pocket wordmark', () => {
    render(
      <AppFrame surface="internal">
        <p>conteúdo interno</p>
      </AppFrame>,
    );

    const header = screen.getByRole('banner');
    const homeLink = screen.getByRole('link', { name: copy.header.homeLabel });

    expect(header).toContainElement(homeLink);
    expect(homeLink).toHaveAttribute('href', '/');
    expect(homeLink.textContent?.trim()).toBe('');
    expect(homeLink.querySelector('img')).toHaveAttribute(
      'src',
      '/brand/pocket-emblem.png',
    );
    expect(header).not.toHaveTextContent('POCKET');
    expect(header).not.toHaveTextContent('Pocket');
    expect(screen.getByText('conteúdo interno')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: copy.internalFooter.githubLabel }),
    ).toHaveAttribute('href', 'https://github.com/GuiSelair/pocket');
  });
});
