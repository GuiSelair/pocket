'use client';

import { useEffect, useRef, useState } from 'react';

import { renderPdfThumbnails } from '../lib/renderPdfThumbnails';

export interface ThumbnailSource {
  id: string;
  bytes: ArrayBuffer;
  pageCount: number;
}

/** A missing key is still rendering; `null` could not be drawn. */
export type PdfThumbnails = Readonly<Record<string, string | null>>;

interface ThumbnailJob {
  controller: AbortController;
  urls: string[];
}

function stopJob(job: ThumbnailJob) {
  job.controller.abort();
  job.urls.forEach((url) => URL.revokeObjectURL(url));
}

export function usePdfThumbnails(
  sources: readonly ThumbnailSource[],
): PdfThumbnails {
  const [thumbnails, setThumbnails] = useState<PdfThumbnails>({});
  const jobs = useRef(new Map<string, ThumbnailJob>());
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    for (const [id, job] of jobs.current) {
      if (sources.some((source) => source.id === id)) continue;
      stopJob(job);
      jobs.current.delete(id);
    }

    for (const source of sources) {
      if (jobs.current.has(source.id)) continue;

      const job: ThumbnailJob = { controller: new AbortController(), urls: [] };
      jobs.current.set(source.id, job);
      const { signal } = job.controller;

      function publish(pageIndex: number, thumbnail: Blob | null) {
        const url = thumbnail ? URL.createObjectURL(thumbnail) : null;
        if (url) job.urls.push(url);
        setThumbnails((current) => ({
          ...current,
          [`${source.id}:${pageIndex}`]: url,
        }));
      }

      function publishFailure() {
        if (signal.aborted) return;
        for (let index = 0; index < source.pageCount; index += 1) {
          publish(index, null);
        }
      }

      // One file at a time keeps memory use low with long documents.
      queue.current = queue.current.then(() =>
        renderPdfThumbnails({
          bytes: source.bytes,
          signal,
          onThumbnail: publish,
        }).catch(publishFailure),
      );
    }
  }, [sources]);

  useEffect(() => {
    const active = jobs.current;
    return () => {
      active.forEach(stopJob);
      active.clear();
    };
  }, []);

  return thumbnails;
}
