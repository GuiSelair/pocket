'use client';

import { useCallback, useRef, useState, type ChangeEvent } from 'react';

import {
  buildCompressedPdfDownloadName,
  downloadBlob,
} from '@/features/image/lib/downloadFileName';
import {
  formatCompressionChange,
  formatFileSize,
} from '@/features/image/lib/formatFileSize';
import { getMessages, type Messages } from '@/i18n';
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';

import type { CompressPdfTaskResult } from '../lib/compressPdfTask';
import { MAX_PDF_BYTES, PDF_MIME_TYPE } from '../lib/pdfLimits';
import { compressPdfTask } from '../lib/pdfTasks';
import { usePdfFirstPagePreview } from './usePdfFirstPagePreview';

export interface CompressPdfScreenModel {
  copy: Messages['home']['compressPdf'];
  error: string | null;
  warning: string | null;
  fileName: string | null;
  originalSizeLabel: string | null;
  resultSizeLabel: string | null;
  reductionLabel: string | null;
  originalPreviewUrl: string | null;
  resultPreviewUrl: string | null;
  originalPreviewFailed: boolean;
  resultPreviewFailed: boolean;
  isProcessing: boolean;
  canDownload: boolean;
  showNotSmaller: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDownload: () => void;
  onClear: () => void;
}

async function hasPdfHeader(file: File) {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return new TextDecoder('latin1').decode(head).includes('%PDF-');
}

function hasCompressedResult(
  result: CompressPdfTaskResult | null,
): result is Extract<CompressPdfTaskResult, { status: 'ok' | 'unchanged' }> {
  return result?.status === 'ok' || result?.status === 'unchanged';
}

export function useCompressPdfScreen(): CompressPdfScreenModel {
  const copy = getMessages().home.compressPdf;
  const session = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [originalBytes, setOriginalBytes] = useState<ArrayBuffer | null>(null);
  const [result, setResult] = useState<CompressPdfTaskResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const compressed = hasCompressedResult(result) ? result : null;
  const originalPreview = usePdfFirstPagePreview(
    originalBytes,
    compressed?.pageCount ?? (originalBytes ? 1 : 0),
  );
  const resultPreview = usePdfFirstPagePreview(
    compressed?.bytes ?? null,
    compressed?.pageCount ?? 0,
  );

  const resetResult = useCallback(() => {
    setError(null);
    setWarning(null);
    setResult(null);
  }, []);

  const onFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      const startedIn = session.current + 1;
      session.current = startedIn;
      resetResult();
      setFileName(file.name);
      setOriginalSize(file.size);
      setOriginalBytes(null);
      setIsProcessing(true);

      try {
        if (file.size > MAX_PDF_BYTES) {
          trackToolError('too-large');
          setError(copy.tooLarge);
          setIsProcessing(false);
          return;
        }

        if (!(await hasPdfHeader(file))) {
          trackToolError('unsupported');
          setError(copy.invalid);
          setIsProcessing(false);
          return;
        }

        const bytes = await file.arrayBuffer();
        setOriginalBytes(bytes);
        trackToolRun({
          action: 'upload',
          inputType: PDF_MIME_TYPE,
          inputBytes: bytes.byteLength,
        });

        const compressedResult = await compressPdfTask({ bytes });
        if (startedIn !== session.current) return;

        if (compressedResult.status === 'protected') {
          trackToolError('unsupported');
          setError(copy.protected);
          setIsProcessing(false);
          return;
        }

        if (compressedResult.status === 'invalid') {
          trackToolError('unsupported');
          setError(copy.invalid);
          setIsProcessing(false);
          return;
        }

        setResult(compressedResult);
        if (compressedResult.status === 'unchanged') {
          setWarning(copy.notSmaller);
        }
      } catch {
        if (startedIn !== session.current) return;
        trackToolError('processing');
        setError(copy.failed);
      }

      if (startedIn === session.current) setIsProcessing(false);
    },
    [copy, resetResult],
  );

  const onDownload = useCallback(() => {
    if (
      !result ||
      result.status !== 'ok' ||
      !fileName ||
      originalSize === null
    ) {
      return;
    }

    const blob = new Blob([result.bytes], { type: PDF_MIME_TYPE });
    downloadBlob(blob, buildCompressedPdfDownloadName(fileName));
    trackToolDownload({
      inputType: PDF_MIME_TYPE,
      inputBytes: originalSize,
      outputType: PDF_MIME_TYPE,
      outputBytes: blob.size,
    });
  }, [fileName, originalSize, result]);

  const onClear = useCallback(() => {
    session.current += 1;
    setFileName(null);
    setOriginalSize(null);
    setOriginalBytes(null);
    setIsProcessing(false);
    resetResult();
  }, [resetResult]);

  return {
    copy,
    error,
    warning,
    fileName,
    originalSizeLabel:
      originalSize === null ? null : formatFileSize(originalSize),
    resultSizeLabel: compressed ? formatFileSize(compressed.resultSize) : null,
    reductionLabel:
      originalSize !== null && compressed
        ? formatCompressionChange(originalSize, compressed.resultSize, copy)
        : null,
    originalPreviewUrl: originalPreview.previewUrl,
    resultPreviewUrl: resultPreview.previewUrl,
    originalPreviewFailed: originalPreview.previewFailed,
    resultPreviewFailed: resultPreview.previewFailed,
    isProcessing,
    canDownload: result?.status === 'ok' && !isProcessing,
    showNotSmaller: result?.status === 'unchanged',
    onFileChange,
    onDownload,
    onClear,
  };
}
