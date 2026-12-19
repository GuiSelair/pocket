import type { Messages } from './types';

export const ptBR: Messages = {
  meta: {
    title: 'Pocket',
    description:
      'Ferramentas rápidas para o dia a dia. Edite imagens, PDFs, áudios e arquivos sem instalar nada.',
  },
  skipToContent: 'Pular para o conteúdo',
  header: {
    homeLabel: 'Pocket, página inicial',
  },
  home: {
    hero: {
      title: 'POCKET',
      subtitle: 'FERRAMENTAS RÁPIDAS PARA O SEU DIA A DIA.',
      description:
        'Edite imagens, PDFs, áudios e arquivos em segundos, sem instalar nada e sem enviar seus arquivos para ninguém.',
      viewTools: 'VER FERRAMENTAS ↓',
      localBadge: 'PRIVADO · SEM CADASTRO',
    },
    catalog: {
      eyebrow: 'FERRAMENTAS',
      title: 'Escolha uma ferramenta e comece agora',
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
      tools: {
        'image-optimizer': {
          title: 'Otimizador de Imagens',
          description:
            'Reduza o tamanho e converta PNG, JPG e WebP em segundos, mantendo a qualidade.',
        },
        'pdf-merge-split': {
          title: 'Juntar & Dividir PDF',
          description:
            'Reorganize, separe ou una páginas dos seus PDFs de forma simples e rápida.',
        },
        'audio-converter': {
          title: 'Conversor de Áudio',
          description:
            'Corte e converta faixas de áudio para o formato que você precisa direto por aqui.',
        },
        'file-processor': {
          title: 'Processador de Arquivos',
          description:
            'Filtre, limpe e converta arquivos grandes sem precisar abrir programas pesados.',
        },
        'gif-frames': {
          title: 'Extrator de Frames & GIF',
          description:
            'Transforme trechos de vídeo em GIFs ou salve quadros em alta qualidade.',
        },
        'local-archiver': {
          title: 'Compactador de Arquivos',
          description:
            'Crie e extraia arquivos ZIP pesados rapidinho, sem precisar subir nada na nuvem.',
        },
      },
    },
  },
  internalFooter: {
    summary:
      'Pocket ajuda você a editar imagens, PDFs, áudios e arquivos em poucos passos.',
    github: 'GitHub',
    githubLabel: 'Pocket no GitHub (abre em uma nova aba)',
  },
};
