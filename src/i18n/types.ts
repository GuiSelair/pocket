import type {
  AdjustmentKey,
  ColorFilter,
} from '@/features/image/lib/colorAdjustments';
import type { PdfRejectionReason } from '@/features/pdf/lib/selectPdfFiles';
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
    edit: {
      title: string;
      description: string;
      chooseImage: string;
      replaceImage: string;
      clearImage: string;
      fileNameLabel: string;
      unsupportedFile: string;
      fileTooLarge: string;
      cropLabel: string;
      cropFree: string;
      rotateLeft: string;
      rotateRight: string;
      flipHorizontal: string;
      flipVertical: string;
      resizeLabel: string;
      widthLabel: string;
      heightLabel: string;
      lockRatio: string;
      unlockRatio: string;
      resizeTooLarge: string;
      colorLabel: string;
      filtersLabel: string;
      filters: Record<ColorFilter, string>;
      adjustments: Record<AdjustmentKey, string>;
      resetAdjustments: string;
      restoreOriginal: string;
      download: string;
      previewAlt: string;
      resultAlt: string;
      original: string;
      preview: string;
    };
    mergePdf: {
      title: string;
      description: string;
      chooseFiles: string;
      clear: string;
      merge: string;
      merging: string;
      reading: string;
      filesLabel: string;
      filePages: string;
      pagesLabel: string;
      pagesHint: string;
      needTwoFiles: string;
      rejectedTitle: {
        one: string;
        many: string;
      };
      rejected: Record<PdfRejectionReason, string>;
      mergeError: string;
      sourcePage: string;
      previewFailed: string;
      pageLabel: string;
      moveBefore: string;
      moveAfter: string;
      remove: string;
      moved: string;
      removed: string;
      dragInstructions: string;
      dragStart: string;
      dragOver: string;
      dragEnd: string;
      dragCancel: string;
    };
    compressPdf: {
      title: string;
      description: string;
      chooseFile: string;
      replaceFile: string;
      clear: string;
      fileNameLabel: string;
      compressing: string;
      before: string;
      after: string;
      reduction: string;
      reductionUnderOnePercent: string;
      sameSize: string;
      increase: string;
      increaseUnderOnePercent: string;
      previewAlt: string;
      resultAlt: string;
      previewFailed: string;
      download: string;
      tooLarge: string;
      invalid: string;
      protected: string;
      failed: string;
      notSmaller: string;
    };
  };
  internalFooter: {
    github: string;
    githubLabel: string;
  };
}
