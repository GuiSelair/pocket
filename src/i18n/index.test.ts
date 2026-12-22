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
      'FERRAMENTAS RÁPIDAS PARA O SEU DIA A DIA.',
    );
    expect(copy.home.hero.description).toBe(
      'Edite imagens, PDFs, áudios e arquivos em segundos, sem instalar nada e sem enviar seus arquivos para ninguém.',
    );
    expect(copy.home.hero.viewTools).toBe('VER FERRAMENTAS ↓');
    expect(copy.home.catalog.title).toBe(
      'Escolha uma ferramenta e comece agora',
    );
    expect(copy.home.catalog.categories.all).toBe('TODAS');
    expect(copy.home.catalog.tools['compress-image'].title).toBe(
      'Comprimir imagem',
    );
    expect(copy.home.catalog.tools['convert-image'].title).toBe(
      'Converter imagem',
    );
    expect(copy.home.catalog.tools['edit-image'].title).toBe('Editar imagem');
    expect(copy.header.homeLabel).toBe('pocket, página inicial');
    expect(copy.header.brandName).toBe('pocket');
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
