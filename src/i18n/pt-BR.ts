import type { Messages } from './types';

export const ptBR: Messages = {
  meta: {
    title: 'Pocket',
    description:
      'Ferramentas rápidas para o dia a dia. Edite imagens, PDFs, áudios e arquivos sem instalar nada.',
  },
  skipToContent: 'Pular para o conteúdo',
  header: {
    homeLabel: 'pocket, página inicial',
    brandName: 'pocket',
    navLabel: 'Ferramentas',
    mobileNavLabel: 'Menu de ferramentas',
    home: 'Início',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
  },
  home: {
    hero: {
      title: 'POCKET',
      subtitle: 'FERRAMENTAS RÁPIDAS PARA O SEU DIA A DIA.',
      description:
        'Edite imagens, PDFs, áudios e arquivos em segundos, sem instalar nada e sem enviar seus arquivos para ninguém.',
      viewTools: 'VER FERRAMENTAS ↓',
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
        'compress-image': {
          title: 'Comprimir imagem',
          description:
            'Deixe fotos JPG, PNG e WebP mais leves para enviar e guardar, no mesmo formato.',
        },
      },
    },
    compress: {
      title: 'Comprimir imagem',
      description: 'JPG, PNG ou WebP, até 25 MB',
      chooseImage: 'Escolher imagem',
      replaceImage: 'Trocar imagem',
      clearImage: 'Limpar imagem',
      fileNameLabel: 'Nome do arquivo: {name}',
      formatsHint: 'JPG, PNG ou WebP, até 25 MB',
      unsupportedFile:
        'Esse arquivo não é uma imagem JPG, PNG ou WebP. Escolha outro arquivo.',
      fileTooLarge: 'Essa imagem passa de 25 MB. Escolha um arquivo menor.',
      qualityLabel: 'Qualidade',
      qualityValue: '{value}%',
      lighter: 'Mais leve',
      balanced: 'Equilibrado',
      highQuality: 'Alta qualidade',
      before: 'Antes',
      after: 'Depois',
      reduction: '{percent}% menor (-{delta})',
      reductionUnderOnePercent: 'menos de 1% menor (-{delta})',
      sameSize: 'mesmo tamanho',
      increase: '{percent}% maior (+{delta})',
      increaseUnderOnePercent: 'menos de 1% maior (+{delta})',
      largerResult:
        'O resultado ficou maior que a original. Você pode manter a imagem original ou testar Converter imagem.',
      revert: 'Voltar para a imagem original',
      download: 'Download',
      previewAlt: 'Prévia da imagem original',
      resultAlt: 'Prévia da imagem comprimida',
    },
  },
  internalFooter: {
    summary:
      'Pocket ajuda você a editar imagens, PDFs, áudios e arquivos em poucos passos.',
    github: 'GitHub',
    githubLabel: 'Pocket no GitHub (abre em uma nova aba)',
  },
};
