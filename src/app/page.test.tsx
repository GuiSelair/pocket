import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from '@/app/page';
import { AppFrame } from '@/components/layout/AppFrame';
import { siteConfig } from '@/config/site';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderHome() {
  return render(
    <AppFrame>
      <HomePage />
    </AppFrame>,
  );
}

describe('home shell', () => {
  it('renders the providers, landmarks and pink hero', () => {
    renderHome();

    expect(
      screen.getByRole('link', { name: 'Pular para o conteúdo' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const hero = document.querySelector('[data-home-hero]');
    expect(hero).toBeInTheDocument();

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Pocketbox');
    expect(screen.getByText(/Poder pesado no navegador/i)).toBeInTheDocument();
  });

  it('links the header and the hero calls to action', () => {
    renderHome();

    expect(screen.getByRole('link', { name: 'Ferramentas' })).toHaveAttribute(
      'href',
      '#ferramentas',
    );
    expect(screen.getByRole('link', { name: 'WASM' })).toHaveAttribute(
      'href',
      '#wasm',
    );
    expect(screen.getByRole('link', { name: 'Workers' })).toHaveAttribute(
      'href',
      '#workers',
    );
    expect(screen.getByRole('link', { name: 'Sobre' })).toHaveAttribute(
      'href',
      '#sobre',
    );
    expect(screen.getByRole('link', { name: 'Abrir app' })).toHaveAttribute(
      'href',
      '#ferramentas',
    );
    expect(
      screen.getByRole('link', { name: 'Explorar tools' }),
    ).toHaveAttribute('href', '#ferramentas');
    expect(screen.getByRole('link', { name: /100% local/i })).toHaveAttribute(
      'href',
      '#wasm',
    );
    expect(screen.getByRole('link', { name: 'Pocketbox' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('shows the deep plum workspace sample and keeps files local', () => {
    renderHome();

    expect(
      screen.getByRole('heading', {
        name: /Processamento pesado fora da main thread/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Ameixa Profunda/)).toBeInTheDocument();

    const readout = screen.getByText(/modulo-wasm\.bin/);
    expect(readout).toHaveTextContent('74%');
    expect(readout).toHaveTextContent('0 KB enviados');

    fireEvent.click(screen.getByRole('button', { name: 'Executar tarefa' }));
    expect(readout).toHaveTextContent('100%');
    expect(readout).toHaveTextContent('0 KB enviados');

    const input = screen.getByLabelText('Escolher arquivo');
    const file = new File(['local'], 'nota.txt', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [file] } });

    expect(screen.getByText(/nota\.txt/)).toHaveTextContent('0%');
    expect(screen.getByText(/nota\.txt/)).toHaveTextContent('0 KB enviados');
  });

  it('points the footer to the repository', () => {
    renderHome();

    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      siteConfig.repositoryUrl,
    );
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'target',
      '_blank',
    );
  });
});

describe('AppProviders', () => {
  it('renders children inside the theme', () => {
    renderWithProviders(<p>conteúdo</p>);

    expect(screen.getByText('conteúdo')).toBeInTheDocument();
  });
});
