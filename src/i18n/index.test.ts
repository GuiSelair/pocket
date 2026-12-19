import { describe, expect, it } from 'vitest';

import { catalogTools } from '@/tools/registry';

import { defaultLocale, getMessages, locales } from './index';

describe('i18n', () => {
  it('keeps pt-BR as the only active locale', () => {
    expect(defaultLocale).toBe('pt-BR');
    expect(locales).toEqual(['pt-BR']);
  });

  it('exposes the Portuguese home strings', () => {
    const copy = getMessages();

    expect(copy.home.hero.title).toBe('POCKET');
    expect(copy.home.hero.subtitle).toBe(
      'OPERAÇÕES PESADAS NO NAVEGADOR. ZERO BACKEND.',
    );
    expect(copy.home.hero.description).toBe(
      'Tudo roda localmente no seu dispositivo com WebAssembly e Web Workers.',
    );
    expect(copy.home.hero.viewTools).toBe('VER FERRAMENTAS ↓');
    expect(copy.home.hero.localBadge).toBe('100% LOCAL · 0 KB ENVIADOS');
    expect(copy.home.catalog.categories.all).toBe('TODAS');
    expect(copy.home.footer.processing).toBe(
      'POCKET · PROCESSAMENTO 100% LOCAL NO NAVEGADOR',
    );
    expect(copy.header.homeLabel).toBe('Pocket, página inicial');
  });

  it('covers every catalog tool in the pt-BR dictionary', () => {
    const copy = getMessages();

    for (const tool of catalogTools) {
      expect(copy.home.catalog.tools[tool.id].title.length).toBeGreaterThan(0);
      expect(
        copy.home.catalog.tools[tool.id].description.length,
      ).toBeGreaterThan(0);
    }
  });
});
