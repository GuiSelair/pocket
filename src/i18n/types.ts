import type { CatalogCategory, CatalogToolId } from '@/tools/registry';

export interface Messages {
  meta: {
    title: string;
    description: string;
  };
  skipToContent: string;
  header: {
    homeLabel: string;
    brandName: string;
    navLabel: string;
    mobileNavLabel: string;
    home: string;
    openMenu: string;
    closeMenu: string;
  };
  home: {
    hero: {
      title: string;
      subtitle: string;
      description: string;
      viewTools: string;
    };
    catalog: {
      eyebrow: string;
      title: string;
      searchLabel: string;
      searchPlaceholder: string;
      filtersLabel: string;
      empty: string;
      soon: string;
      open: string;
      categories: Record<CatalogCategory | 'all', string>;
      tools: Record<CatalogToolId, { title: string; description: string }>;
    };
    continuity: {
      title: string;
      previewAlt: string;
      fileNameLabel: string;
      continueCurrent: string;
      useOriginal: string;
      chooseAnother: string;
      continueIn: string;
    };
    compress: {
      title: string;
      description: string;
      chooseImage: string;
      replaceImage: string;
      clearImage: string;
      fileNameLabel: string;
      formatsHint: string;
      unsupportedFile: string;
      fileTooLarge: string;
      qualityLabel: string;
      qualityValue: string;
      lighter: string;
      balanced: string;
      highQuality: string;
      before: string;
      after: string;
      reduction: string;
      reductionUnderOnePercent: string;
      sameSize: string;
      increase: string;
      increaseUnderOnePercent: string;
      largerResult: string;
      download: string;
      previewAlt: string;
      resultAlt: string;
    };
    convert: {
      title: string;
      description: string;
      chooseImage: string;
      replaceImage: string;
      clearImage: string;
      fileNameLabel: string;
      unsupportedFile: string;
      fileTooLarge: string;
      formatLabel: string;
      jpeg: string;
      png: string;
      webp: string;
      qualityLabel: string;
      qualityValue: string;
      before: string;
      after: string;
      download: string;
      previewAlt: string;
      resultAlt: string;
    };
  };
  internalFooter: {
    github: string;
    githubLabel: string;
  };
}
