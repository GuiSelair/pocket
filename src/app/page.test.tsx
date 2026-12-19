import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from '@/app/page';
import { AppFrame } from '@/components/layout/AppFrame';
import { getMessages } from '@/i18n';
import { renderWithProviders } from '@/test/renderWithProviders';

const copy = getMessages();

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
      expect(Number(doodle.getAttribute('width'))).toBeGreaterThanOrEqual(36);
      expect(Number(doodle.getAttribute('width'))).toBeLessThanOrEqual(44);
      expect(Number(doodle.getAttribute('height'))).toBeGreaterThanOrEqual(36);
      expect(Number(doodle.getAttribute('height'))).toBeLessThanOrEqual(44);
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
    expect(screen.queryByText(/WASM|WebAssembly|Web Workers/i)).toBeNull();
  });

  it('filters the catalog by search and category', () => {
    renderHome();

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      copy.home.catalog.title,
    );
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['image-optimizer'].title,
      }),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole('searchbox', { name: copy.home.catalog.searchLabel }),
      {
        target: { value: 'pdf' },
      },
    );
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['pdf-merge-split'].title,
      }),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole('searchbox', { name: copy.home.catalog.searchLabel }),
      {
        target: { value: '' },
      },
    );
    fireEvent.click(
      screen.getByRole('button', { name: copy.home.catalog.categories.audio }),
    );
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['audio-converter'].title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: copy.home.catalog.categories.audio }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(
      screen.getByRole('button', { name: copy.home.catalog.categories.all }),
    );
    fireEvent.change(
      screen.getByRole('searchbox', { name: copy.home.catalog.searchLabel }),
      {
        target: { value: 'audio' },
      },
    );
    expect(
      screen.getByRole('heading', {
        name: copy.home.catalog.tools['audio-converter'].title,
      }),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole('searchbox', { name: copy.home.catalog.searchLabel }),
      {
        target: { value: 'zzzz' },
      },
    );
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      copy.home.catalog.empty,
    );
  });
});

describe('AppProviders', () => {
  it('renders children inside the theme', () => {
    renderWithProviders(<p>conteúdo</p>);

    expect(screen.getByText('conteúdo')).toBeInTheDocument();
  });
});
