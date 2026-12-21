import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppFrame } from '@/components/layout/AppFrame';
import { surfaceFromPath } from '@/components/layout/surfaceFromPath';
import { getMessages } from '@/i18n';
import { catalogTools, getReadyCatalogTools } from '@/tools/registry';

const copy = getMessages();

function renderInternalHeader() {
  return render(
    <AppFrame surface="internal">
      <p>conteúdo interno</p>
    </AppFrame>,
  );
}

describe('internal header', () => {
  it('maps only the home path to the headerless surface', () => {
    expect(surfaceFromPath('/')).toBe('home');
    expect(surfaceFromPath('/compress-image')).toBe('internal');
  });

  it('shows the hero pocket logo and the pocket name as a home link', () => {
    renderInternalHeader();

    const header = screen.getByRole('banner');
    const homeLink = screen.getByRole('link', { name: copy.header.homeLabel });

    expect(header).toContainElement(homeLink);
    expect(homeLink).toHaveAttribute('href', '/');
    expect(homeLink).toHaveTextContent(copy.header.brandName);
    expect(homeLink.querySelector('img')).toHaveAttribute(
      'src',
      '/brand/pocket-hero-compact.png',
    );
    expect(copy.header.brandName).toBe('pocket');
    expect(screen.getByText('conteúdo interno')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: copy.internalFooter.githubLabel }),
    ).toHaveAttribute('href', 'https://github.com/GuiSelair/pocket');
  });

  it('lists home and every active tool in the header navigation', () => {
    renderInternalHeader();

    const nav = document.querySelector(
      `nav[aria-label="${copy.header.navLabel}"]`,
    );
    expect(nav).not.toBeNull();
    const homeLink = within(nav as HTMLElement).getByRole('link', {
      name: copy.header.home,
      hidden: true,
    });
    expect(homeLink).toHaveAttribute('href', '/');

    for (const tool of getReadyCatalogTools(catalogTools)) {
      const toolLink = within(nav as HTMLElement).getByRole('link', {
        name: copy.home.catalog.tools[tool.id].title,
        hidden: true,
      });
      expect(toolLink).toHaveAttribute('href', tool.href);
    }
  });

  it('opens the mobile menu with home and active tools', () => {
    renderInternalHeader();

    const menuButton = screen.getByRole('button', {
      name: copy.header.openMenu,
    });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(menuButton);

    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    const menu = screen.getByRole('navigation', {
      name: copy.header.mobileNavLabel,
    });
    expect(
      within(menu).getByRole('link', { name: copy.header.home }),
    ).toHaveAttribute('href', '/');
    expect(
      within(menu).getByRole('link', {
        name: copy.home.catalog.tools['compress-image'].title,
      }),
    ).toHaveAttribute('href', '/compress-image');
  });
});
