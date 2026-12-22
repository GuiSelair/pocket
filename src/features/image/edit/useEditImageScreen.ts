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
  type ToolRunDetails,
} from '@/lib/analytics';
import { useLatestTask } from '@/lib/useLatestTask';
import { useTrackTaskError } from '@/lib/useTrackTaskError';

import {
  buildColorMatrix,
  isNeutralColor,
  NEUTRAL_COLOR,
  type AdjustmentKey,
  type ColorFilter,
  type ColorSettings,
} from '../lib/colorAdjustments';
import {
  createDefaultCrop,
  cropForAspect,
  flipCrop,
  rotateCrop,
  type CropAspect,
  type CropRect,
} from '../lib/cropGeometry';
import { buildEditedDownloadName, downloadBlob } from '../lib/downloadFileName';
import type { EditImageTaskPayload } from '../lib/editImageTask';
import {
  isUnchangedEdit,
  orientImage,
  readImageSize,
  type EditOperations,
} from '../lib/editImage';
import { formatFileSize } from '../lib/formatFileSize';
import {
  acceptCurrentImage,
  clearImageStore,
  loadImageSession,
  revertToOriginalImage,
  saveOriginalImage,
  type ImageSession,
  type StoredImage,
} from '../lib/imageStore';
import { editImageTask } from '../lib/imageTasks';
import { listEditOperations } from '../lib/listEditOperations';
import {
  exceedsResizeLimit,
  MAX_RESIZE_DIMENSION,
  nextLockedSize,
} from '../lib/resizeGeometry';
import { validateImageFile } from '../lib/validateImageFile';
import { useColorAdjustments } from './useColorAdjustments';

type Rotation = EditOperations['rotation'];

export const EDIT_PREVIEW_DEBOUNCE_MS = 400;

export interface EditImageScreenModel {
  copy: Messages['home']['edit'];
  error: string | null;
  fileName: string | null;
  hasImage: boolean;
  isLoadingSession: boolean;
  showContinuity: boolean;
  canRestoreOriginal: boolean;
  canDownload: boolean;
  isProcessing: boolean;
  currentPreviewUrl: string | null;
  cropPreviewUrl: string | null;
  resultPreviewUrl: string | null;
  continuityPreviewUrl: string | null;
  currentSizeLabel: string | null;
  resultSizeLabel: string | null;
  crop: CropRect;
  cropAspect: CropAspect;
  imageWidth: number;
  imageHeight: number;
  rotation: Rotation;
  flipHorizontal: boolean;
  flipVertical: boolean;
  width: number;
  height: number;
  widthInput: string;
  heightInput: string;
  lockRatio: boolean;
  maxResizeDimension: number;
  resizeLimitMessage: string | null;
  color: ColorSettings;
  previewFilter: { id: string; values: string } | null;
  onAdjustmentChange: (adjustment: AdjustmentKey, value: number) => void;
  onFilterChange: (filter: ColorFilter) => void;
  onResetAdjustments: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onContinueCurrent: () => void;
  onRestoreFromContinuity: () => void;
  onChooseAnother: () => void;
  onCropAspectChange: (aspect: CropAspect) => void;
  onCropChange: (crop: CropRect) => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onFlipHorizontal: () => void;
  onFlipVertical: () => void;
  onWidthChange: (value: string) => void;
  onHeightChange: (value: string) => void;
  onWidthBlur: () => void;
  onHeightBlur: () => void;
  onToggleLock: () => void;
  onRestoreOriginal: () => void;
  onDownload: () => void;
  onClear: () => void;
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

function rotateBy(current: Rotation, delta: 90 | -90): Rotation {
  return ((((current + delta) % 360) + 360) % 360) as Rotation;
}

function orientedSize(width: number, height: number, rotation: Rotation) {
  if (rotation === 90 || rotation === 270) {
    return { width: height, height: width };
  }
  return { width, height };
}

function croppedSize(
  width: number,
  height: number,
  rotation: Rotation,
  crop: CropRect,
) {
  const oriented = orientedSize(width, height, rotation);
  return {
    width: Math.max(1, Math.round(oriented.width * crop.width)),
    height: Math.max(1, Math.round(oriented.height * crop.height)),
  };
}

async function runEditTask(payload: EditImageTaskPayload) {
  return editImageTask(payload);
}

function useEditedBlob(payload: EditImageTaskPayload | null) {
  const { outcome, isPending } = useLatestTask(runEditTask, payload);
  useTrackTaskError(outcome, isPending);

  const blob = useMemo(() => {
    if (!outcome?.ok) return null;
    return new Blob([outcome.result.bytes], { type: outcome.result.type });
  }, [outcome]);

  return { blob, isPending };
}

function trackEditRun(action: ToolRunDetails['action'], image: StoredImage) {
  trackToolRun({ action, inputType: image.type, inputBytes: image.size });
}

function buildPreviewFilter(color: ColorSettings) {
  if (isNeutralColor(color)) return null;
  const { filter, brightness, contrast, saturation } = color;
  return {
    // A new id per setting makes every browser repaint the filtered image.
    id: `color-preview-${filter}-${brightness}-${contrast}-${saturation}`,
    values: buildColorMatrix(color).join(' '),
  };
}

export function useEditImageScreen(): EditImageScreenModel {
  const copy = getMessages().home.edit;
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedFromOriginal = useRef(true);
  const savedSinceOpen = useRef(false);
  const {
    color,
    settledColor,
    isColorSettling,
    onAdjustmentChange,
    onFilterChange,
    onResetAdjustments,
    resetColor,
  } = useColorAdjustments(EDIT_PREVIEW_DEBOUNCE_MS);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<ImageSession | null>(null);
  const [working, setWorking] = useState<StoredImage | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [showContinuity, setShowContinuity] = useState(false);
  const [awaitingUpload, setAwaitingUpload] = useState(false);
  const [imageWidth, setImageWidth] = useState(1);
  const [imageHeight, setImageHeight] = useState(1);
  const [cropAspect, setCropAspect] = useState<CropAspect>('free');
  const [crop, setCrop] = useState<CropRect>(createDefaultCrop());
  const [rotation, setRotation] = useState<Rotation>(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [width, setWidth] = useState(1);
  const [height, setHeight] = useState(1);
  const [widthInput, setWidthInput] = useState('1');
  const [heightInput, setHeightInput] = useState('1');
  const [ratioWidth, setRatioWidth] = useState(1);
  const [ratioHeight, setRatioHeight] = useState(1);
  const [lockRatio, setLockRatio] = useState(true);
  const [resizeLimitMessage, setResizeLimitMessage] = useState<string | null>(
    null,
  );
  const [taskInput, setTaskInput] = useState<EditImageTaskPayload | null>(null);
  const [orientedBlob, setOrientedBlob] = useState<Blob | null>(null);
  const [isAwaitingPreview, setIsAwaitingPreview] = useState(false);

  const preview = useEditedBlob(working ? taskInput : null);
  const coloredInput = useMemo(() => {
    if (!working || !taskInput || isNeutralColor(settledColor)) return null;
    return {
      ...taskInput,
      operations: { ...taskInput.operations, color: settledColor },
    };
  }, [settledColor, taskInput, working]);
  const colored = useEditedBlob(coloredInput);

  const previewBlob = preview.blob;
  const acceptedBlob = coloredInput ? colored.blob : previewBlob;
  const isRendering = preview.isPending || colored.isPending;

  const currentPreviewUrl = useObjectUrl(working?.blob ?? null);
  const cropPreviewUrl = useObjectUrl(orientedBlob ?? working?.blob ?? null);
  const resultPreviewUrl = useObjectUrl(previewBlob);
  const continuityPreviewUrl = useObjectUrl(session?.current.blob ?? null);

  const clearPreviewTimer = useCallback(() => {
    if (!previewTimer.current) return;
    clearTimeout(previewTimer.current);
    previewTimer.current = null;
  }, []);

  const resetDraft = useCallback(
    (nextWidth: number, nextHeight: number) => {
      setCropAspect('free');
      setCrop(createDefaultCrop());
      setRotation(0);
      setFlipHorizontal(false);
      setFlipVertical(false);
      setWidth(nextWidth);
      setHeight(nextHeight);
      setWidthInput(String(nextWidth));
      setHeightInput(String(nextHeight));
      setRatioWidth(nextWidth);
      setRatioHeight(nextHeight);
      setLockRatio(true);
      setResizeLimitMessage(null);
      savedSinceOpen.current = false;
      resetColor();
    },
    [resetColor],
  );

  const openEditor = useCallback(
    async (image: StoredImage, nextSession: ImageSession) => {
      const size = await readImageSize(image.blob);
      openedFromOriginal.current = nextSession.isCurrentOriginal;
      setSession(nextSession);
      setWorking(image);
      setShowContinuity(false);
      setAwaitingUpload(false);
      setImageWidth(size.width);
      setImageHeight(size.height);
      setIsAwaitingPreview(true);
      resetDraft(size.width, size.height);
    },
    [resetDraft],
  );

  useEffect(() => {
    let cancelled = false;

    loadImageSession().then((loaded) => {
      if (cancelled) return;
      if (!loaded) {
        setAwaitingUpload(true);
        setIsLoadingSession(false);
        return;
      }
      setSession(loaded);
      setShowContinuity(true);
      setIsLoadingSession(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!working) return;

    let cancelled = false;
    orientImage(working.blob, rotation, flipHorizontal, flipVertical).then(
      (blob) => {
        if (!cancelled) setOrientedBlob(blob);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [flipHorizontal, flipVertical, rotation, working]);

  useEffect(() => {
    if (!working) return;

    let cancelled = false;
    clearPreviewTimer();
    previewTimer.current = setTimeout(() => {
      previewTimer.current = null;
      working.blob.arrayBuffer().then((bytes) => {
        if (cancelled) return;
        setTaskInput({
          bytes,
          type: working.type,
          operations: {
            rotation,
            flipHorizontal,
            flipVertical,
            crop,
            width,
            height,
            color: NEUTRAL_COLOR,
          },
        });
        setIsAwaitingPreview(false);
      });
    }, EDIT_PREVIEW_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearPreviewTimer();
    };
  }, [
    clearPreviewTimer,
    crop,
    flipHorizontal,
    flipVertical,
    height,
    rotation,
    width,
    working,
  ]);

  useEffect(() => {
    if (!working || !acceptedBlob || isRendering || isAwaitingPreview) return;
    if (isColorSettling) return;

    const unchanged = isUnchangedEdit(
      {
        rotation,
        flipHorizontal,
        flipVertical,
        crop,
        width,
        height,
        color: settledColor,
      },
      imageWidth,
      imageHeight,
    );

    let cancelled = false;

    const persistPreview = async () => {
      if (unchanged) {
        if (!openedFromOriginal.current) {
          if (!savedSinceOpen.current) return;
          const reopened = await acceptCurrentImage(working.blob, working.name);
          if (!cancelled) setSession(reopened);
          return;
        }
        const currentSession = await loadImageSession();
        if (cancelled || !currentSession || currentSession.isCurrentOriginal) {
          return;
        }
        const restored = await revertToOriginalImage();
        if (!cancelled) setSession(restored);
        return;
      }

      savedSinceOpen.current = true;
      const nextSession = await acceptCurrentImage(acceptedBlob, working.name);
      if (!cancelled) setSession(nextSession);
    };

    void persistPreview();

    return () => {
      cancelled = true;
    };
  }, [
    acceptedBlob,
    crop,
    flipHorizontal,
    flipVertical,
    height,
    imageHeight,
    imageWidth,
    isAwaitingPreview,
    isColorSettling,
    isRendering,
    rotation,
    settledColor,
    width,
    working,
  ]);

  const syncSizeFromCrop = useCallback(
    (nextCrop: CropRect, nextRotation: Rotation) => {
      const next = croppedSize(imageWidth, imageHeight, nextRotation, nextCrop);
      setWidth(next.width);
      setHeight(next.height);
      setWidthInput(String(next.width));
      setHeightInput(String(next.height));
      setRatioWidth(next.width);
      setRatioHeight(next.height);
    },
    [imageHeight, imageWidth],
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

      setError(null);
      const nextSession = await saveOriginalImage(file);
      await openEditor(nextSession.original, nextSession);
      trackEditRun('upload', nextSession.original);
    },
    [copy.fileTooLarge, copy.unsupportedFile, openEditor],
  );

  const onContinueCurrent = useCallback(() => {
    if (!session) return;
    void openEditor(session.current, session).then(() => {
      trackEditRun('continue_current', session.current);
    });
  }, [openEditor, session]);

  const onRestoreFromContinuity = useCallback(async () => {
    if (!session) return;
    const nextSession = session.isCurrentOriginal
      ? session
      : await revertToOriginalImage();
    await openEditor(nextSession.original, nextSession);
    trackEditRun('use_original', nextSession.original);
  }, [openEditor, session]);

  const onChooseAnother = useCallback(() => {
    setShowContinuity(false);
    setAwaitingUpload(true);
    setWorking(null);
  }, []);

  const onCropAspectChange = useCallback(
    (aspect: CropAspect) => {
      const oriented = orientedSize(imageWidth, imageHeight, rotation);
      const nextCrop = cropForAspect(aspect, oriented.width, oriented.height);
      setCropAspect(aspect);
      setCrop(nextCrop);
      setIsAwaitingPreview(true);
      syncSizeFromCrop(nextCrop, rotation);
    },
    [imageHeight, imageWidth, rotation, syncSizeFromCrop],
  );

  const onCropChange = useCallback(
    (nextCrop: CropRect) => {
      setCrop(nextCrop);
      setIsAwaitingPreview(true);
      syncSizeFromCrop(nextCrop, rotation);
    },
    [rotation, syncSizeFromCrop],
  );

  const onRotateLeft = useCallback(() => {
    const nextRotation = rotateBy(rotation, -90);
    const nextCrop = rotateCrop(crop, 'left');
    setRotation(nextRotation);
    setCrop(nextCrop);
    setIsAwaitingPreview(true);
    syncSizeFromCrop(nextCrop, nextRotation);
  }, [crop, rotation, syncSizeFromCrop]);

  const onRotateRight = useCallback(() => {
    const nextRotation = rotateBy(rotation, 90);
    const nextCrop = rotateCrop(crop, 'right');
    setRotation(nextRotation);
    setCrop(nextCrop);
    setIsAwaitingPreview(true);
    syncSizeFromCrop(nextCrop, nextRotation);
  }, [crop, rotation, syncSizeFromCrop]);

  const onFlipHorizontal = useCallback(() => {
    setFlipHorizontal((value) => !value);
    setCrop((current) => flipCrop(current, 'horizontal'));
    setIsAwaitingPreview(true);
  }, []);

  const onFlipVertical = useCallback(() => {
    setFlipVertical((value) => !value);
    setCrop((current) => flipCrop(current, 'vertical'));
    setIsAwaitingPreview(true);
  }, []);

  const onWidthChange = useCallback(
    (value: string) => {
      setWidthInput(value);
      if (value.trim() === '') return;
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) return;
      const next = nextLockedSize(
        'width',
        parsed,
        ratioWidth,
        ratioHeight,
        lockRatio,
      );
      setWidth(next.width);
      setHeight(next.height);
      setWidthInput(String(next.width));
      if (lockRatio) setHeightInput(String(next.height));
      setResizeLimitMessage(
        exceedsResizeLimit(parsed, lockRatio ? next.height : height)
          ? copy.resizeTooLarge
          : null,
      );
      setIsAwaitingPreview(true);
    },
    [copy.resizeTooLarge, height, lockRatio, ratioHeight, ratioWidth],
  );

  const onHeightChange = useCallback(
    (value: string) => {
      setHeightInput(value);
      if (value.trim() === '') return;
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) return;
      const next = nextLockedSize(
        'height',
        parsed,
        ratioWidth,
        ratioHeight,
        lockRatio,
      );
      setWidth(next.width);
      setHeight(next.height);
      setHeightInput(String(next.height));
      if (lockRatio) setWidthInput(String(next.width));
      setResizeLimitMessage(
        exceedsResizeLimit(lockRatio ? next.width : width, parsed)
          ? copy.resizeTooLarge
          : null,
      );
      setIsAwaitingPreview(true);
    },
    [copy.resizeTooLarge, lockRatio, ratioHeight, ratioWidth, width],
  );

  const onWidthBlur = useCallback(() => {
    if (widthInput.trim() !== '') return;
    setWidthInput(String(width));
  }, [width, widthInput]);

  const onHeightBlur = useCallback(() => {
    if (heightInput.trim() !== '') return;
    setHeightInput(String(height));
  }, [height, heightInput]);

  const onToggleLock = useCallback(() => {
    setLockRatio((value) => !value);
  }, []);

  const onRestoreOriginal = useCallback(async () => {
    const nextSession = await revertToOriginalImage();
    await openEditor(nextSession.original, nextSession);
  }, [openEditor]);

  const onDownload = useCallback(async () => {
    if (!working) return;
    const blob = acceptedBlob ?? working.blob;
    downloadBlob(blob, buildEditedDownloadName(working.name, blob.type));
    trackToolDownload({
      inputType: working.type,
      inputBytes: working.size,
      outputType: blob.type,
      outputBytes: blob.size,
      editOps: listEditOperations(
        {
          rotation,
          flipHorizontal,
          flipVertical,
          crop,
          width,
          height,
          color: settledColor,
        },
        croppedSize(imageWidth, imageHeight, rotation, crop),
      ),
    });
    if (acceptedBlob) {
      const nextSession = await acceptCurrentImage(acceptedBlob, working.name);
      setSession(nextSession);
    }
  }, [
    acceptedBlob,
    crop,
    flipHorizontal,
    flipVertical,
    height,
    imageHeight,
    imageWidth,
    rotation,
    settledColor,
    width,
    working,
  ]);

  const onClear = useCallback(async () => {
    clearPreviewTimer();
    await clearImageStore();
    setSession(null);
    setWorking(null);
    setOrientedBlob(null);
    setShowContinuity(false);
    setAwaitingUpload(true);
    setError(null);
    setTaskInput(null);
    setIsAwaitingPreview(false);
    resetDraft(1, 1);
  }, [clearPreviewTimer, resetDraft]);

  const hasImage = Boolean(working) && !showContinuity;
  const isProcessing = isRendering || isAwaitingPreview || isColorSettling;

  return {
    copy,
    error,
    fileName: working?.name ?? session?.current.name ?? null,
    hasImage,
    isLoadingSession,
    showContinuity: showContinuity && !awaitingUpload,
    canRestoreOriginal: Boolean(session && !session.isCurrentOriginal),
    canDownload: Boolean(working) && !isProcessing && Boolean(acceptedBlob),
    isProcessing,
    currentPreviewUrl,
    cropPreviewUrl,
    resultPreviewUrl,
    continuityPreviewUrl,
    currentSizeLabel: working ? formatFileSize(working.size) : null,
    resultSizeLabel: acceptedBlob ? formatFileSize(acceptedBlob.size) : null,
    crop,
    cropAspect,
    imageWidth: orientedSize(imageWidth, imageHeight, rotation).width,
    imageHeight: orientedSize(imageWidth, imageHeight, rotation).height,
    rotation,
    flipHorizontal,
    flipVertical,
    width,
    height,
    widthInput,
    heightInput,
    lockRatio,
    maxResizeDimension: MAX_RESIZE_DIMENSION,
    resizeLimitMessage,
    color,
    previewFilter: buildPreviewFilter(color),
    onAdjustmentChange,
    onFilterChange,
    onResetAdjustments,
    onFileChange,
    onContinueCurrent,
    onRestoreFromContinuity,
    onChooseAnother,
    onCropAspectChange,
    onCropChange,
    onRotateLeft,
    onRotateRight,
    onFlipHorizontal,
    onFlipVertical,
    onWidthChange,
    onHeightChange,
    onWidthBlur,
    onHeightBlur,
    onToggleLock,
    onRestoreOriginal,
    onDownload,
    onClear,
  };
}
