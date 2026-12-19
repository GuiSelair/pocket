import type { Messages } from './types';

export const ptBR: Messages = {
  meta: {
    title: 'Pocket',
    description:
      'Operações pesadas 100% locais no navegador, com Web Workers e WebAssembly, sem backend.',
  },
  skipToContent: 'Pular para o conteúdo',
  header: {
    homeLabel: 'Pocket, página inicial',
  },
  home: {
    hero: {
      title: 'POCKET',
      subtitle: 'OPERAÇÕES PESADAS NO NAVEGADOR. ZERO BACKEND.',
      description:
        'Tudo roda localmente no seu dispositivo com WebAssembly e Web Workers.',
      viewTools: 'VER FERRAMENTAS ↓',
      localBadge: '100% LOCAL · 0 KB ENVIADOS',
    },
    catalog: {
      eyebrow: 'FERRAMENTAS',
      title: 'Escolha uma ferramenta e rode direto no navegador',
      searchLabel: 'Buscar ferramenta',
      searchPlaceholder: 'Buscar ferramenta (ex: comprimir, PDF, converter)...',
      filtersLabel: 'Categorias',
      empty: 'Nenhuma ferramenta encontrada.',
      soon: 'EM BREVE',
      open: 'ABRIR →',
      categories: {
        all: 'TODAS',
        image: 'IMAGEM',
        pdf: 'PDF',
        audio: 'ÁUDIO',
        data: 'DADOS',
        video: 'VÍDEO',
        archive: 'ARQUIVOS',
      },
      engines: {
        wasm: 'WASM',
        worker: 'WORKER',
      },
      tools: {
        'image-optimizer': {
          title: 'Otimizador de Imagens',
          description:
            'Comprima e converta PNG, JPG e WebP em lote fora da main thread.',
        },
        'pdf-merge-split': {
          title: 'Juntar & Dividir PDF',
          description:
            'Reorganize, extraia ou una páginas de PDFs grandes sem upload.',
        },
        'audio-converter': {
          title: 'Conversor de Áudio',
          description:
            'Corte e converta faixas pesadas direto na memória do navegador.',
        },
        'file-processor': {
          title: 'Processador de Arquivos',
          description:
            'Filtre, transforme e inspecione datasets grandes sem travar a tela.',
        },
        'gif-frames': {
          title: 'Extrator de Frames & GIF',
          description:
            'Gere clipes curtos e extraia quadros localmente via WebAssembly.',
        },
        'local-archiver': {
          title: 'Compactador Local',
          description:
            'Crie e extraia arquivos ZIP pesados sem enviar nada para servidores.',
        },
      },
    },
    footer: {
      processing: 'POCKET · PROCESSAMENTO 100% LOCAL NO NAVEGADOR',
      stack: '0 KB ENVIADOS · WEB WORKERS + WASM',
    },
  },
  internalFooter: {
    summary:
      'Pocket executa operações pesadas no navegador, com workers e WASM, sem backend.',
    github: 'GitHub',
    githubLabel: 'Pocket no GitHub (abre em uma nova aba)',
  },
};
