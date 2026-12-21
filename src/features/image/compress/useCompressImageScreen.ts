'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';

import { getMessages, type Messages } from '@/i18n';
import { useLatestTask } from '@/lib/useLatestTask';

import {
  BALANCED_IMAGE_QUALITY,
  DEFAULT_IMAGE_QUALITY,
  HIGH_IMAGE_QUALITY,
  LIGHTER_IMAGE_QUALITY,
  MAX_IMAGE_QUALITY,
  MIN_IMAGE_QUALITY,
} from '../lib/compressImage';
import type { CompressImageTaskPayload } from '../lib/compressImageTask';
import {
  buildCompressedDownloadName,
  downloadBlob,
} from '../lib/downloadFileName';
import { formatFileSize, reductionPercent } from '../lib/formatFileSize';
import {
  acceptCurrentImage,
  clearImageStore,
  loadImageSession,
  revertToOriginalImage,
  saveOriginalImage,
  type StoredImage,
} from '../lib/imageStore';
import { compressImageTask } from '../lib/imageTasks';
import { validateImageFile } from '../lib/validateImageFile';

export interface CompressImageScreenModel {
  copy: Messages['home']['compress'];
  error: string | null;
  fileName: string | null;
  quality: number;
  isProcessing: boolean;
  hasImage: boolean;
  canRevert: boolean;
  originalPreviewUrl: string | null;
  resultPreviewUrl: string | null;
  originalSizeLabel: string | null;
  resultSizeLabel: string | null;
  reductionLabel: string | null;
  showLargerWarning: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onQualityChange: (quality: number) => void;
  onLighter: () => void;
  onBalanced: () => void;
  onHighQuality: () => void;
  onDownload: () => void;
  onRevert: () => void;
  onClear: () => void;
}

const QUALITY_DEBOUNCE_MS = 1000;

function clampQuality(value: number) {
  return Math.min(MAX_IMAGE_QUALITY, Math.max(MIN_IMAGE_QUALITY, value));
}

async function runCompressTask(payload: CompressImageTaskPayload) {
  return compressImageTask(payload);
}

function useObjectUrl(blob: Blob | null) {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  return url;
}

export function useCompressImageScreen(): CompressImageScreenModel {
  const copy = getMessages().home.compress;
  const inputQuality = useRef(DEFAULT_IMAGE_QUALITY);
  const qualityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settledTaskInput = useRef<CompressImageTaskPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [original, setOriginal] = useState<StoredImage | null>(null);
  const [current, setCurrent] = useState<StoredImage | null>(null);
  const [canRevert, setCanRevert] = useState(false);
  const [quality, setQuality] = useState(DEFAULT_IMAGE_QUALITY);
  const [isAwaitingResult, setIsAwaitingResult] = useState(false);
  const [taskInput, setTaskInput] = useState<CompressImageTaskPayload | null>(
    null,
  );

  const { outcome, isPending } = useLatestTask(runCompressTask, taskInput);

  useEffect(() => {
    if (!taskInput || isPending || !outcome) return;
    if (outcome.ok) settledTaskInput.current = taskInput;
    if (taskInput.quality === inputQuality.current) {
      setIsAwaitingResult(false);
    }
  }, [isPending, outcome, taskInput]);

  const previewBlob = useMemo(() => {
    if (!outcome?.ok) return null;
    return new Blob([outcome.result.bytes], { type: outcome.result.type });
  }, [outcome]);
  const originalPreviewUrl = useObjectUrl(original?.blob ?? null);
  const resultPreviewUrl = useObjectUrl(previewBlob);

  useEffect(() => {
    let cancelled = false;

    loadImageSession().then(async (session) => {
      if (cancelled || !session) return;
      setOriginal(session.original);
      setCurrent(session.current);
      setCanRevert(!session.isCurrentOriginal);
      const bytes = await session.original.blob.arrayBuffer();
      if (cancelled) return;
      setTaskInput({
        bytes,
        type: session.original.type,
        quality: inputQuality.current,
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const compressOriginal = useCallback(
    async (image: StoredImage, nextQuality: number) => {
      const bytes = await image.blob.arrayBuffer();
      setTaskInput({
        bytes,
        type: image.type,
        quality: nextQuality,
      });
    },
    [],
  );

  const clearQualityTimer = useCallback(() => {
    if (!qualityTimer.current) return;
    clearTimeout(qualityTimer.current);
    qualityTimer.current = null;
  }, []);

  useEffect(() => clearQualityTimer, [clearQualityTimer]);

  const onFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      const validation = await validateImageFile(file);
      if (!validation.ok) {
        setError(
          validation.reason === 'too-large'
            ? copy.fileTooLarge
            : copy.unsupportedFile,
        );
        return;
      }

      setError(null);
      const session = await saveOriginalImage(file);
      setOriginal(session.original);
      setCurrent(session.current);
      setCanRevert(false);
      await compressOriginal(session.original, quality);
    },
    [compressOriginal, copy.fileTooLarge, copy.unsupportedFile, quality],
  );

  const onQualityChange = useCallback(
    (nextQuality: number) => {
      const clamped = clampQuality(nextQuality);
      inputQuality.current = clamped;
      setQuality(clamped);
      if (!original) return;

      clearQualityTimer();
      const settledInput = settledTaskInput.current;
      if (settledInput?.quality === clamped && !isPending) {
        if (taskInput !== settledInput) setTaskInput(settledInput);
        setIsAwaitingResult(false);
        return;
      }

      setIsAwaitingResult(true);
      qualityTimer.current = setTimeout(() => {
        qualityTimer.current = null;
        void compressOriginal(original, clamped);
      }, QUALITY_DEBOUNCE_MS);
    },
    [clearQualityTimer, compressOriginal, isPending, original, taskInput],
  );

  const onLighter = useCallback(() => {
    onQualityChange(LIGHTER_IMAGE_QUALITY);
  }, [onQualityChange]);

  const onBalanced = useCallback(() => {
    onQualityChange(BALANCED_IMAGE_QUALITY);
  }, [onQualityChange]);

  const onHighQuality = useCallback(() => {
    onQualityChange(HIGH_IMAGE_QUALITY);
  }, [onQualityChange]);

  const onDownload = useCallback(async () => {
    if (!previewBlob || !original) return;
    downloadBlob(
      previewBlob,
      buildCompressedDownloadName(original.name, previewBlob.type),
    );
    const session = await acceptCurrentImage(previewBlob, original.name);
    setCurrent(session.current);
    setCanRevert(true);
  }, [original, previewBlob]);

  const onRevert = useCallback(async () => {
    const session = await revertToOriginalImage();
    setOriginal(session.original);
    setCurrent(session.current);
    setCanRevert(false);
    await compressOriginal(session.original, quality);
  }, [compressOriginal, quality]);

  const onClear = useCallback(async () => {
    clearQualityTimer();
    await clearImageStore();
    setOriginal(null);
    setCurrent(null);
    setCanRevert(false);
    setError(null);
    setQuality(DEFAULT_IMAGE_QUALITY);
    setIsAwaitingResult(false);
    inputQuality.current = DEFAULT_IMAGE_QUALITY;
    settledTaskInput.current = null;
    setTaskInput(null);
  }, [clearQualityTimer]);

  const originalSize = original?.size ?? 0;
  const resultSize = previewBlob?.size ?? 0;
  const percent =
    original && previewBlob ? reductionPercent(originalSize, resultSize) : null;

  return {
    copy,
    error,
    fileName: original?.name ?? current?.name ?? null,
    quality,
    isProcessing: isPending || isAwaitingResult,
    hasImage: Boolean(original),
    canRevert,
    originalPreviewUrl,
    resultPreviewUrl,
    originalSizeLabel: original ? formatFileSize(original.size) : null,
    resultSizeLabel: previewBlob ? formatFileSize(previewBlob.size) : null,
    reductionLabel:
      percent !== null && percent > 0
        ? copy.reduction.replace('{percent}', String(percent))
        : null,
    showLargerWarning: Boolean(
      original && previewBlob && previewBlob.size > original.size,
    ),
    onFileChange,
    onQualityChange,
    onLighter,
    onBalanced,
    onHighQuality,
    onDownload,
    onRevert,
    onClear,
  };
}
