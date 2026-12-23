'use client';

import { useCallback, useRef, useState, type ChangeEvent } from 'react';

import {
  buildCompressedPdfDownloadName,
  downloadBlob,
} from '@/features/image/lib/downloadFileName';
import { formatFileSize } from '@/features/image/lib/formatFileSize';
import { getMessages, type Messages } from '@/i18n';
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';

import type { CompressPdfTaskResult } from '../lib/compressPdfTask';
import { MAX_PDF_BYTES, PDF_MIME_TYPE } from '../lib/pdfLimits';
import { compressPdfTask } from '../lib/pdfTasks';

export interface CompressPdfScreenModel {
  copy: Messages['home']['compressPdf'];
  error: string | null;
  warning: string | null;
  fileName: string | null;
  originalSizeLabel: string | null;
  resultSizeLabel: string | null;
  isProcessing: boolean;
  canDownload: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDownload: () => void;
  onClear: () => void;
}

async function hasPdfHeader(file: File) {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return new TextDecoder('latin1').decode(head).includes('%PDF-');
}

export function useCompressPdfScreen(): CompressPdfScreenModel {
  const copy = getMessages().home.compressPdf;
  const session = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [result, setResult] = useState<CompressPdfTaskResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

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
        trackToolRun({
          action: 'upload',
          inputType: PDF_MIME_TYPE,
          inputBytes: bytes.byteLength,
        });

        const compressed = await compressPdfTask({ bytes });
        if (startedIn !== session.current) return;

        if (compressed.status === 'protected') {
          trackToolError('unsupported');
          setError(copy.protected);
          setIsProcessing(false);
          return;
        }

        if (compressed.status === 'invalid') {
          trackToolError('unsupported');
          setError(copy.invalid);
          setIsProcessing(false);
          return;
        }

        setResult(compressed);
        if (compressed.status === 'unchanged') {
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
    setIsProcessing(false);
    resetResult();
  }, [resetResult]);

  const resultSize =
    result && (result.status === 'ok' || result.status === 'unchanged')
      ? result.resultSize
      : null;

  return {
    copy,
    error,
    warning,
    fileName,
    originalSizeLabel:
      originalSize === null ? null : formatFileSize(originalSize),
    resultSizeLabel: resultSize === null ? null : formatFileSize(resultSize),
    isProcessing,
    canDownload: result?.status === 'ok' && !isProcessing,
    onFileChange,
    onDownload,
    onClear,
  };
}
