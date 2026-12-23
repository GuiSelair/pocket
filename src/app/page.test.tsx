import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from '@/app/page';
import { AppFrame } from '@/components/layout/AppFrame';
import { getMessages } from '@/i18n';
import { renderWithProviders } from '@/test/renderWithProviders';

const copy = getMessages();
const forbiddenTerms =
  /WASM|WebAssembly|Web Workers|main thread|backend|datasets/i;

function renderHome() {
  return render(
    <AppFrame surface="home">
      <HomePage />
    </AppFrame>,
  );
}

describe('home page', () => {
  it('opens on the hero without a header and shows pt-BR copy', () => {
    renderHome();

    expect(
      screen.getByRole('link', { name: copy.skipToContent }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();

    const hero = document.querySelector('[data-home-hero]');
    expect(hero).toBeInTheDocument();

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(copy.home.hero.title);
    expect(screen.getByText(copy.home.hero.subtitle)).toBeInTheDocument();
    expect(screen.getByText(copy.home.hero.description)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: copy.home.hero.viewTools }),
    ).toHaveAttribute('href', '#tools');
    expect(
      screen.queryByText('PRIVADO · SEM CADASTRO'),
    ).not.toBeInTheDocument();

    const art = hero?.querySelector('img');
    expect(art).toHaveAttribute('src', '/brand/pocket-hero-compact.png');
    expect(art).toHaveStyle({ imageRendering: 'pixelated' });
    expect(art).toHaveClass('hero-compact-float');

    const stars = hero?.querySelectorAll('.hero-star') ?? [];
    expect(stars).toHaveLength(40);
    expect(hero?.querySelectorAll('[data-hero-star="desktop"]')).toHaveLength(
      16,
    );
    expect(
      [...stars].filter((star) => !star.hasAttribute('data-hero-star')),
    ).toHaveLength(24);
    const doodles = [...(hero?.querySelectorAll('.hero-doodle svg') ?? [])];
    expect(doodles).toHaveLength(3);
    expect(
      [...(hero?.querySelectorAll('[data-hero-doodle]') ?? [])].map((doodle) =>
        doodle.getAttribute('data-hero-doodle'),
      ),
    ).toEqual(['file', 'camera', 'loading']);
    doodles.forEach((doodle) => {
      expect(doodle).toHaveAttribute('shape-rendering', 'crispEdges');
      expect(doodle).toHaveClass('hero-doodle-icon');
      expect(Number(doodle.getAttribute('width'))).toBe(40);
      expect(Number(doodle.getAttribute('height'))).toBe(40);
    });
    expect(hero?.querySelectorAll('.hero-load-seg')).toHaveLength(8);
    expect(hero?.querySelector('.hero-load-spin')).toHaveAttribute(
      'shape-rendering',
      'crispEdges',
    );
    const doodleMarks = [...(hero?.querySelectorAll('.hero-doodle') ?? [])];
    const doodleDurations = doodleMarks.map(
      (doodle) => (doodle as HTMLElement).style.animationDuration,
    );
    const doodleDelays = doodleMarks.map(
      (doodle) => (doodle as HTMLElement).style.animationDelay,
    );
    expect(new Set(doodleDurations).size).toBe(doodleDurations.length);
    expect(new Set(doodleDelays).size).toBe(doodleDelays.length);
    const durations = [...stars].map(
      (star) => (star as HTMLElement).style.animationDuration,
    );
    const delays = [...stars].map(
      (star) => (star as HTMLElement).style.animationDelay,
    );
    expect(new Set(durations).size).toBe(durations.length);
    expect(new Set(delays).size).toBe(delays.length);
    stars.forEach((star) => {
      expect(star).toHaveAttribute('aria-hidden', 'true');
    });

    expect(screen.queryByText('Pocketbox')).not.toBeInTheDocument();
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });

  it('shows a clean catalog with the active cards', () => {
    renderHome();

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      copy.home.catalog.title,
    );
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    const filters = screen.getByRole('group', {
      name: copy.home.catalog.filtersLabel,
    });
    expect(
      within(filters)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual([
      copy.home.catalog.categories.all,
      copy.home.catalog.categories.image,
      copy.home.catalog.categories.pdf,
    ]);
    expect(screen.queryByText(copy.home.catalog.soon)).not.toBeInTheDocument();
    expect(screen.queryByText('Otimizador de Imagens')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(
      screen.getByRole('link', {
        name: new RegExp(copy.home.catalog.tools['merge-pdf'].title, 'i'),
      }),
    ).toHaveAttribute('href', '/merge-pdf');
    expect(
      screen.getByRole('link', {
        name: new RegExp(copy.home.catalog.tools['compress-pdf'].title, 'i'),
      }),
    ).toHaveAttribute('href', '/compress-pdf');

    const compressCard = screen.getByRole('link', {
      name: new RegExp(copy.home.catalog.tools['compress-image'].title, 'i'),
    });
    expect(compressCard).toHaveAttribute('href', '/compress-image');
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['compress-image'].title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(copy.home.catalog.tools['compress-image'].description),
    ).toBeInTheDocument();

    const convertCard = screen.getByRole('link', {
      name: new RegExp(copy.home.catalog.tools['convert-image'].title, 'i'),
    });
    expect(convertCard).toHaveAttribute('href', '/convert-image');
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['convert-image'].title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(copy.home.catalog.tools['convert-image'].description),
    ).toBeInTheDocument();

    const editCard = screen.getByRole('link', {
      name: new RegExp(copy.home.catalog.tools['edit-image'].title, 'i'),
    });
    expect(editCard).toHaveAttribute('href', '/edit-image');
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['edit-image'].title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(copy.home.catalog.tools['edit-image'].description),
    ).toBeInTheDocument();
    expect(screen.queryByText(forbiddenTerms)).toBeNull();
  });
});

describe('AppProviders', () => {
  it('renders children inside the theme', () => {
    renderWithProviders(<p>conteúdo</p>);

    expect(screen.getByText('conteúdo')).toBeInTheDocument();
  });
});
