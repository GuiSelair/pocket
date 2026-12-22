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
  DEFAULT_CONVERT_FORMAT,
  DEFAULT_CONVERT_QUALITY,
  MAX_CONVERT_QUALITY,
  MIN_CONVERT_QUALITY,
  type ConvertImageFormat,
} from '../lib/convertImage';
import type { ConvertImageTaskPayload } from '../lib/convertImageTask';
import {
  buildConvertedDownloadName,
  buildStoredImageName,
  downloadBlob,
} from '../lib/downloadFileName';
import { formatFileSize } from '../lib/formatFileSize';
import { acceptCurrentImage, type StoredImage } from '../lib/imageStore';
import { convertImageTask } from '../lib/imageTasks';
import { validateImageFile } from '../lib/validateImageFile';

export interface ConvertImageScreenModel {
  copy: Messages['home']['convert'];
  error: string | null;
  fileName: string | null;
  format: ConvertImageFormat;
  quality: number;
  showQuality: boolean;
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
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onFormatChange: (format: ConvertImageFormat) => void;
  onQualityChange: (quality: number) => void;
  onDownload: () => void;
  onClear: () => void;
  onContinueCurrent: () => void;
  onUseOriginal: () => void;
  onChooseAnother: () => void;
}

const OPTION_DEBOUNCE_MS = 1000;

function clampQuality(value: number) {
  return Math.min(MAX_CONVERT_QUALITY, Math.max(MIN_CONVERT_QUALITY, value));
}

async function runConvertTask(payload: ConvertImageTaskPayload) {
  return convertImageTask(payload);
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

export function useConvertImageScreen(): ConvertImageScreenModel {
  const copy = getMessages().home.convert;
  const continuity = useImageContinuity();
  const inputQuality = useRef(DEFAULT_CONVERT_QUALITY);
  const inputFormat = useRef<ConvertImageFormat>(DEFAULT_CONVERT_FORMAT);
  const optionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settledTaskInput = useRef<ConvertImageTaskPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<StoredImage | null>(null);
  const [format, setFormat] = useState<ConvertImageFormat>(
    DEFAULT_CONVERT_FORMAT,
  );
  const [quality, setQuality] = useState(DEFAULT_CONVERT_QUALITY);
  const [isAwaitingResult, setIsAwaitingResult] = useState(false);
  const [taskInput, setTaskInput] = useState<ConvertImageTaskPayload | null>(
    null,
  );

  const { outcome, isPending } = useLatestTask(runConvertTask, taskInput);
  useTrackTaskError(outcome, isPending);

  useEffect(() => {
    if (!taskInput || isPending || !outcome) return;
    if (outcome.ok) settledTaskInput.current = taskInput;
    if (
      taskInput.format === inputFormat.current &&
      taskInput.quality === inputQuality.current
    ) {
      setIsAwaitingResult(false);
    }
  }, [isPending, outcome, taskInput]);

  const previewBlob = useMemo(() => {
    if (!outcome?.ok) return null;
    return new Blob([outcome.result.bytes], { type: outcome.result.type });
  }, [outcome]);
  const originalPreviewUrl = useObjectUrl(source?.blob ?? null);
  const resultPreviewUrl = useObjectUrl(previewBlob);

  const convertSource = useCallback(
    async (
      image: StoredImage,
      nextFormat: ConvertImageFormat,
      nextQuality: number,
    ) => {
      const bytes = await image.blob.arrayBuffer();
      setTaskInput({
        bytes,
        type: image.type,
        format: nextFormat,
        quality: nextQuality,
      });
    },
    [],
  );

  const clearOptionTimer = useCallback(() => {
    if (!optionTimer.current) return;
    clearTimeout(optionTimer.current);
    optionTimer.current = null;
  }, []);

  useEffect(() => clearOptionTimer, [clearOptionTimer]);

  const beginWithImage = useCallback(
    async (image: StoredImage) => {
      setSource(image);
      setError(null);
      await convertSource(image, inputFormat.current, inputQuality.current);
    },
    [convertSource],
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

  const scheduleConvert = useCallback(
    (nextFormat: ConvertImageFormat, nextQuality: number) => {
      if (!source) return;

      clearOptionTimer();
      const settledInput = settledTaskInput.current;
      if (
        settledInput?.format === nextFormat &&
        settledInput.quality === nextQuality &&
        !isPending
      ) {
        if (taskInput !== settledInput) setTaskInput(settledInput);
        setIsAwaitingResult(false);
        return;
      }

      setIsAwaitingResult(true);
      optionTimer.current = setTimeout(() => {
        optionTimer.current = null;
        void convertSource(source, nextFormat, nextQuality);
      }, OPTION_DEBOUNCE_MS);
    },
    [clearOptionTimer, convertSource, isPending, source, taskInput],
  );

  const onFormatChange = useCallback(
    (nextFormat: ConvertImageFormat) => {
      inputFormat.current = nextFormat;
      setFormat(nextFormat);
      scheduleConvert(nextFormat, inputQuality.current);
    },
    [scheduleConvert],
  );

  const onQualityChange = useCallback(
    (nextQuality: number) => {
      const clamped = clampQuality(nextQuality);
      inputQuality.current = clamped;
      setQuality(clamped);
      if (inputFormat.current === 'png') return;
      scheduleConvert(inputFormat.current, clamped);
    },
    [scheduleConvert],
  );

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
      buildConvertedDownloadName(originalName, previewBlob.type),
    );
    trackToolDownload({
      inputType: source.type,
      inputBytes: source.size,
      outputType: previewBlob.type,
      outputBytes: previewBlob.size,
      quality:
        previewBlob.type === 'image/png'
          ? undefined
          : settledTaskInput.current?.quality,
    });
    await acceptPreview();
  }, [acceptPreview, continuity.session?.original.name, previewBlob, source]);

  const onClear = useCallback(async () => {
    clearOptionTimer();
    await continuity.clear();
    setSource(null);
    setError(null);
    setFormat(DEFAULT_CONVERT_FORMAT);
    setQuality(DEFAULT_CONVERT_QUALITY);
    setIsAwaitingResult(false);
    inputFormat.current = DEFAULT_CONVERT_FORMAT;
    inputQuality.current = DEFAULT_CONVERT_QUALITY;
    settledTaskInput.current = null;
    setTaskInput(null);
  }, [clearOptionTimer, continuity]);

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

  return {
    copy,
    error,
    fileName: source?.name ?? null,
    format,
    quality,
    showQuality: format !== 'png',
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
    onFileChange,
    onFormatChange,
    onQualityChange,
    onDownload,
    onClear,
    onContinueCurrent,
    onUseOriginal,
    onChooseAnother,
  };
}
