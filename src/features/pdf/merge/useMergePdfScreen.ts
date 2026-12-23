'use client';

import { useCallback, useRef, useState, type ChangeEvent } from 'react';

import {
  buildMergedDownloadName,
  downloadBlob,
} from '@/features/image/lib/downloadFileName';
import { getMessages, type Messages } from '@/i18n';
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';

import {
  createPageRefs,
  movePage,
  removePage,
  type PageRef,
} from '../lib/pageOrder';
import { PDF_MIME_TYPE } from '../lib/pdfLimits';
import { inspectPdfTask, mergePdfTask } from '../lib/pdfTasks';
import {
  selectPdfFiles,
  type PdfRejectionReason,
  type RejectedPdf,
} from '../lib/selectPdfFiles';
import { usePdfThumbnails, type PdfThumbnails } from './usePdfThumbnails';

export interface PdfSource {
  id: string;
  name: string;
  bytes: ArrayBuffer;
  pageCount: number;
}

export interface MergePdfScreenModel {
  copy: Messages['home']['mergePdf'];
  sources: PdfSource[];
  pages: PageRef[];
  thumbnails: PdfThumbnails;
  rejected: RejectedPdf[];
  isReading: boolean;
  isMerging: boolean;
  hasMergeError: boolean;
  canMerge: boolean;
  onFilesChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onMovePage: (fromId: string, toId: string) => void;
  onRemovePage: (id: string) => void;
  onMerge: () => void;
  onClear: () => void;
}

function trackRejection(reason: PdfRejectionReason) {
  if (reason === 'tooMany') return;
  if (reason === 'tooLarge') return trackToolError('too-large');
  if (reason === 'failed') return trackToolError('processing');
  trackToolError('unsupported');
}

export function useMergePdfScreen(): MergePdfScreenModel {
  const copy = getMessages().home.mergePdf;
  const [sources, setSources] = useState<PdfSource[]>([]);
  const [pages, setPages] = useState<PageRef[]>([]);
  const [rejected, setRejected] = useState<RejectedPdf[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [hasMergeError, setHasMergeError] = useState(false);
  const nextSourceId = useRef(0);
  // Clearing the screen makes any read or merge still running stale.
  const session = useRef(0);
  const thumbnails = usePdfThumbnails(sources);

  const onFilesChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? []);
      event.target.value = '';
      if (files.length === 0) return;

      const startedIn = session.current;
      setIsReading(true);
      setRejected([]);
      setHasMergeError(false);

      const selection = await selectPdfFiles(
        files,
        sources.length,
        inspectPdfTask,
      );
      if (startedIn !== session.current) return;

      const added = selection.accepted.map((pdf) => {
        nextSourceId.current += 1;
        return { ...pdf, id: `pdf-${nextSourceId.current}` };
      });
      added.forEach((source) => {
        trackToolRun({
          action: 'upload',
          inputType: PDF_MIME_TYPE,
          inputBytes: source.bytes.byteLength,
        });
      });
      selection.rejected.forEach(({ reason }) => trackRejection(reason));

      if (added.length > 0) {
        setSources((current) => [...current, ...added]);
        setPages((current) => [
          ...current,
          ...added.flatMap((source) =>
            createPageRefs(source.id, source.pageCount),
          ),
        ]);
      }
      setRejected(selection.rejected);
      setIsReading(false);
    },
    [sources.length],
  );

  const onMovePage = useCallback((fromId: string, toId: string) => {
    setHasMergeError(false);
    setPages((current) => movePage(current, fromId, toId));
  }, []);

  const onRemovePage = useCallback(
    (id: string) => {
      const next = removePage(pages, id);
      setHasMergeError(false);
      setPages(next);

      // A file without pages leaves the list and frees its slot.
      const remaining = sources.filter((source) =>
        next.some((page) => page.sourceId === source.id),
      );
      if (remaining.length !== sources.length) setSources(remaining);
    },
    [pages, sources],
  );

  const onMerge = useCallback(async () => {
    const startedIn = session.current;
    setIsMerging(true);
    setHasMergeError(false);

    try {
      const { bytes } = await mergePdfTask({
        files: sources.map((source) => source.bytes),
        pages: pages.map((page) => ({
          fileIndex: sources.findIndex((source) => source.id === page.sourceId),
          pageIndex: page.pageIndex,
        })),
      });
      if (startedIn !== session.current) return;

      const output = new Blob([bytes], { type: PDF_MIME_TYPE });
      downloadBlob(output, buildMergedDownloadName(sources[0].name));
      trackToolDownload({
        inputType: PDF_MIME_TYPE,
        inputBytes: sources.reduce(
          (total, source) => total + source.bytes.byteLength,
          0,
        ),
        outputType: PDF_MIME_TYPE,
        outputBytes: output.size,
      });
    } catch {
      if (startedIn !== session.current) return;
      trackToolError('processing');
      setHasMergeError(true);
    }
    setIsMerging(false);
  }, [pages, sources]);

  const onClear = useCallback(() => {
    session.current += 1;
    setSources([]);
    setPages([]);
    setRejected([]);
    setIsReading(false);
    setIsMerging(false);
    setHasMergeError(false);
  }, []);

  const canMerge = sources.length >= 2 && !isReading && !isMerging;

  return {
    copy,
    sources,
    pages,
    thumbnails,
    rejected,
    isReading,
    isMerging,
    hasMergeError,
    canMerge,
    onFilesChange,
    onMovePage,
    onRemovePage,
    onMerge,
    onClear,
  };
}
