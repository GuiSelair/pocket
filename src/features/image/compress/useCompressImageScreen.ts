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
import {
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from '@/lib/analytics';
import { useLatestTask } from '@/lib/useLatestTask';
import { useTrackTaskError } from '@/lib/useTrackTaskError';

import { useImageContinuity } from '../continuity/useImageContinuity';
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
  buildStoredImageName,
  downloadBlob,
} from '../lib/downloadFileName';
import { formatCompressionChange, formatFileSize } from '../lib/formatFileSize';
import { acceptCurrentImage, type StoredImage } from '../lib/imageStore';
import { compressImageTask } from '../lib/imageTasks';
import { validateImageFile } from '../lib/validateImageFile';

export interface CompressImageScreenModel {
  copy: Messages['home']['compress'];
  error: string | null;
  fileName: string | null;
  quality: number;
  isProcessing: boolean;
  isLoadingSession: boolean;
  showContinuityPrompt: boolean;
  continuityPreviewUrl: string | null;
  continuityFileName: string | null;
  hasImage: boolean;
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
  onClear: () => void;
  onContinueCurrent: () => void;
  onUseOriginal: () => void;
  onChooseAnother: () => void;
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
  const continuity = useImageContinuity();
  const inputQuality = useRef(DEFAULT_IMAGE_QUALITY);
  const qualityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settledTaskInput = useRef<CompressImageTaskPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<StoredImage | null>(null);
  const [quality, setQuality] = useState(DEFAULT_IMAGE_QUALITY);
  const [isAwaitingResult, setIsAwaitingResult] = useState(false);
  const [taskInput, setTaskInput] = useState<CompressImageTaskPayload | null>(
    null,
  );

  const { outcome, isPending } = useLatestTask(runCompressTask, taskInput);
  useTrackTaskError(outcome, isPending);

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
  const originalPreviewUrl = useObjectUrl(source?.blob ?? null);
  const resultPreviewUrl = useObjectUrl(previewBlob);

  const compressSource = useCallback(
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

  const beginWithImage = useCallback(
    async (image: StoredImage) => {
      setSource(image);
      setError(null);
      await compressSource(image, inputQuality.current);
    },
    [compressSource],
  );

  const onFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      const validation = await validateImageFile(file);
      if (!validation.ok) {
        trackToolError(validation.reason);
        setError(
          validation.reason === 'too-large'
            ? copy.fileTooLarge
            : copy.unsupportedFile,
        );
        return;
      }

      const image = await continuity.startFromFile(file);
      trackToolRun({
        action: 'upload',
        inputType: image.type,
        inputBytes: image.size,
      });
      await beginWithImage(image);
    },
    [beginWithImage, continuity, copy.fileTooLarge, copy.unsupportedFile],
  );

  const onQualityChange = useCallback(
    (nextQuality: number) => {
      const clamped = clampQuality(nextQuality);
      inputQuality.current = clamped;
      setQuality(clamped);
      if (!source) return;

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
        void compressSource(source, clamped);
      }, QUALITY_DEBOUNCE_MS);
    },
    [clearQualityTimer, compressSource, isPending, source, taskInput],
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

  const acceptPreview = useCallback(async () => {
    if (!previewBlob || !source) return false;
    const originalName = continuity.session?.original.name ?? source.name;
    await acceptCurrentImage(
      previewBlob,
      buildStoredImageName(originalName, previewBlob.type),
    );
    return true;
  }, [continuity.session?.original.name, previewBlob, source]);

  const onDownload = useCallback(async () => {
    if (!previewBlob || !source) return;
    const originalName = continuity.session?.original.name ?? source.name;
    downloadBlob(
      previewBlob,
      buildCompressedDownloadName(originalName, previewBlob.type),
    );
    trackToolDownload({
      inputType: source.type,
      inputBytes: source.size,
      outputType: previewBlob.type,
      outputBytes: previewBlob.size,
      quality: settledTaskInput.current?.quality,
    });
    await acceptPreview();
  }, [acceptPreview, continuity.session?.original.name, previewBlob, source]);

  const onClear = useCallback(async () => {
    clearQualityTimer();
    await continuity.clear();
    setSource(null);
    setError(null);
    setQuality(DEFAULT_IMAGE_QUALITY);
    setIsAwaitingResult(false);
    inputQuality.current = DEFAULT_IMAGE_QUALITY;
    settledTaskInput.current = null;
    setTaskInput(null);
  }, [clearQualityTimer, continuity]);

  const onContinueCurrent = useCallback(async () => {
    const image = await continuity.continueCurrent();
    if (!image) return;
    trackToolRun({
      action: 'continue_current',
      inputType: image.type,
      inputBytes: image.size,
    });
    await beginWithImage(image);
  }, [beginWithImage, continuity]);

  const onUseOriginal = useCallback(async () => {
    const image = await continuity.useOriginal();
    if (!image) return;
    trackToolRun({
      action: 'use_original',
      inputType: image.type,
      inputBytes: image.size,
    });
    await beginWithImage(image);
  }, [beginWithImage, continuity]);

  const onChooseAnother = useCallback(() => {
    continuity.chooseAnother();
    setSource(null);
    setTaskInput(null);
  }, [continuity]);

  const originalSize = source?.size ?? 0;
  const resultSize = previewBlob?.size ?? 0;

  return {
    copy,
    error,
    fileName: source?.name ?? null,
    quality,
    isProcessing: isPending || isAwaitingResult,
    isLoadingSession: continuity.status === 'loading',
    showContinuityPrompt: continuity.status === 'prompt',
    continuityPreviewUrl: continuity.previewUrl,
    continuityFileName: continuity.session?.current.name ?? null,
    hasImage: Boolean(source),
    originalPreviewUrl,
    resultPreviewUrl,
    originalSizeLabel: source ? formatFileSize(source.size) : null,
    resultSizeLabel: previewBlob ? formatFileSize(previewBlob.size) : null,
    reductionLabel:
      source && previewBlob
        ? formatCompressionChange(originalSize, resultSize, copy)
        : null,
    showLargerWarning: Boolean(
      source && previewBlob && previewBlob.size > source.size,
    ),
    onFileChange,
    onQualityChange,
    onLighter,
    onBalanced,
    onHighQuality,
    onDownload,
    onClear,
    onContinueCurrent,
    onUseOriginal,
    onChooseAnother,
  };
}
