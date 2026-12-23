'use client';

import { useEffect, useState } from 'react';

import { renderPdfThumbnails } from '../lib/renderPdfThumbnails';

export function usePdfFirstPagePreview(
  bytes: ArrayBuffer | null,
  pageCount: number,
) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const canPreview = Boolean(bytes) && pageCount > 0;

  useEffect(() => {
    if (!bytes || pageCount < 1) return;

    const controller = new AbortController();
    let objectUrl: string | null = null;

    void renderPdfThumbnails({
      bytes,
      pageCount: 1,
      signal: controller.signal,
      onThumbnail: (_pageIndex, thumbnail) => {
        if (controller.signal.aborted) return;
        if (!thumbnail) {
          setPreviewFailed(true);
          setPreviewUrl(null);
          return;
        }
        objectUrl = URL.createObjectURL(thumbnail);
        setPreviewFailed(false);
        setPreviewUrl(objectUrl);
      },
    });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [bytes, pageCount]);

  return {
    previewUrl: canPreview ? previewUrl : null,
    previewFailed: canPreview ? previewFailed : false,
  };
}
