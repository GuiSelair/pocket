'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
} from 'react';

import { getMessages, type Messages } from '@/i18n';
import { useLatestTask } from '@/lib/useLatestTask';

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
import {
  applyResizePreset,
  nextLockedSize,
  type ResizePresetId,
} from '../lib/resizeGeometry';
import { validateImageFile } from '../lib/validateImageFile';

type Rotation = EditOperations['rotation'];

export interface EditImageScreenModel {
  copy: Messages['home']['edit'];
  continuityCopy: Messages['home']['continuity'];
  error: string | null;
  fileName: string | null;
  hasImage: boolean;
  showContinuity: boolean;
  canRestoreOriginal: boolean;
  canApply: boolean;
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
  lockRatio: boolean;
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
  onWidthChange: (value: number) => void;
  onHeightChange: (value: number) => void;
  onToggleLock: () => void;
  onPreset: (presetId: ResizePresetId) => void;
  onApply: () => void;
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

export function useEditImageScreen(): EditImageScreenModel {
  const copy = getMessages().home.edit;
  const continuityCopy = getMessages().home.continuity;
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<ImageSession | null>(null);
  const [working, setWorking] = useState<StoredImage | null>(null);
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
  const [lockRatio, setLockRatio] = useState(true);
  const [taskInput, setTaskInput] = useState<EditImageTaskPayload | null>(null);
  const [orientedBlob, setOrientedBlob] = useState<Blob | null>(null);

  const { outcome, isPending } = useLatestTask(
    runEditTask,
    working ? taskInput : null,
  );

  const previewBlob = useMemo(() => {
    if (!outcome?.ok) return null;
    return new Blob([outcome.result.bytes], { type: outcome.result.type });
  }, [outcome]);

  const currentPreviewUrl = useObjectUrl(working?.blob ?? null);
  const cropPreviewUrl = useObjectUrl(orientedBlob ?? working?.blob ?? null);
  const resultPreviewUrl = useObjectUrl(previewBlob);
  const continuityPreviewUrl = useObjectUrl(session?.current.blob ?? null);

  const resetDraft = useCallback((nextWidth: number, nextHeight: number) => {
    setCropAspect('free');
    setCrop(createDefaultCrop());
    setRotation(0);
    setFlipHorizontal(false);
    setFlipVertical(false);
    setWidth(nextWidth);
    setHeight(nextHeight);
    setLockRatio(true);
  }, []);

  const openEditor = useCallback(
    async (image: StoredImage, nextSession: ImageSession) => {
      const size = await readImageSize(image.blob);
      setSession(nextSession);
      setWorking(image);
      setShowContinuity(false);
      setAwaitingUpload(false);
      setImageWidth(size.width);
      setImageHeight(size.height);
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
        return;
      }
      setSession(loaded);
      setShowContinuity(true);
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
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [crop, flipHorizontal, flipVertical, height, rotation, width, working]);

  const syncSizeFromCrop = useCallback(
    (nextCrop: CropRect, nextRotation: Rotation) => {
      const next = croppedSize(imageWidth, imageHeight, nextRotation, nextCrop);
      setWidth(next.width);
      setHeight(next.height);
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
    },
    [copy.fileTooLarge, copy.unsupportedFile, openEditor],
  );

  const onContinueCurrent = useCallback(() => {
    if (!session) return;
    void openEditor(session.current, session);
  }, [openEditor, session]);

  const onRestoreFromContinuity = useCallback(async () => {
    if (!session) return;
    const nextSession = session.isCurrentOriginal
      ? session
      : await revertToOriginalImage();
    await openEditor(nextSession.original, nextSession);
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
      syncSizeFromCrop(nextCrop, rotation);
    },
    [imageHeight, imageWidth, rotation, syncSizeFromCrop],
  );

  const onCropChange = useCallback(
    (nextCrop: CropRect) => {
      setCrop(nextCrop);
      syncSizeFromCrop(nextCrop, rotation);
    },
    [rotation, syncSizeFromCrop],
  );

  const onRotateLeft = useCallback(() => {
    const nextRotation = rotateBy(rotation, -90);
    const nextCrop = rotateCrop(crop, 'left');
    setRotation(nextRotation);
    setCrop(nextCrop);
    syncSizeFromCrop(nextCrop, nextRotation);
  }, [crop, rotation, syncSizeFromCrop]);

  const onRotateRight = useCallback(() => {
    const nextRotation = rotateBy(rotation, 90);
    const nextCrop = rotateCrop(crop, 'right');
    setRotation(nextRotation);
    setCrop(nextCrop);
    syncSizeFromCrop(nextCrop, nextRotation);
  }, [crop, rotation, syncSizeFromCrop]);

  const onFlipHorizontal = useCallback(() => {
    setFlipHorizontal((value) => !value);
    setCrop((current) => flipCrop(current, 'horizontal'));
  }, []);

  const onFlipVertical = useCallback(() => {
    setFlipVertical((value) => !value);
    setCrop((current) => flipCrop(current, 'vertical'));
  }, []);

  const onWidthChange = useCallback(
    (value: number) => {
      const next = nextLockedSize('width', value, width, height, lockRatio);
      setWidth(next.width);
      setHeight(next.height);
    },
    [height, lockRatio, width],
  );

  const onHeightChange = useCallback(
    (value: number) => {
      const next = nextLockedSize('height', value, width, height, lockRatio);
      setWidth(next.width);
      setHeight(next.height);
    },
    [height, lockRatio, width],
  );

  const onToggleLock = useCallback(() => {
    setLockRatio((value) => !value);
  }, []);

  const onPreset = useCallback(
    (presetId: ResizePresetId) => {
      const base = croppedSize(imageWidth, imageHeight, rotation, crop);
      const next = applyResizePreset(presetId, base.width, base.height);
      setWidth(next.width);
      setHeight(next.height);
    },
    [crop, imageHeight, imageWidth, rotation],
  );

  const onApply = useCallback(async () => {
    if (!previewBlob || !working) return;
    const nextSession = await acceptCurrentImage(previewBlob, working.name);
    await openEditor(nextSession.current, nextSession);
  }, [openEditor, previewBlob, working]);

  const onRestoreOriginal = useCallback(async () => {
    const nextSession = await revertToOriginalImage();
    await openEditor(nextSession.original, nextSession);
  }, [openEditor]);

  const onDownload = useCallback(() => {
    if (!working) return;
    const blob = previewBlob ?? working.blob;
    downloadBlob(blob, buildEditedDownloadName(working.name, blob.type));
  }, [previewBlob, working]);

  const onClear = useCallback(async () => {
    await clearImageStore();
    setSession(null);
    setWorking(null);
    setOrientedBlob(null);
    setShowContinuity(false);
    setAwaitingUpload(true);
    setError(null);
    setTaskInput(null);
    resetDraft(1, 1);
  }, [resetDraft]);

  const cropped = croppedSize(imageWidth, imageHeight, rotation, crop);
  const hasPendingEdit =
    rotation !== 0 ||
    flipHorizontal ||
    flipVertical ||
    crop.x !== 0 ||
    crop.y !== 0 ||
    crop.width !== 1 ||
    crop.height !== 1 ||
    width !== cropped.width ||
    height !== cropped.height;
  const hasImage = Boolean(working) && !showContinuity;

  return {
    copy,
    continuityCopy,
    error,
    fileName: working?.name ?? session?.current.name ?? null,
    hasImage,
    showContinuity: showContinuity && !awaitingUpload,
    canRestoreOriginal: Boolean(session && !session.isCurrentOriginal),
    canApply: Boolean(previewBlob) && hasPendingEdit && !isPending,
    isProcessing: isPending,
    currentPreviewUrl,
    cropPreviewUrl,
    resultPreviewUrl,
    continuityPreviewUrl,
    currentSizeLabel: working ? formatFileSize(working.size) : null,
    resultSizeLabel: previewBlob ? formatFileSize(previewBlob.size) : null,
    crop,
    cropAspect,
    imageWidth: orientedSize(imageWidth, imageHeight, rotation).width,
    imageHeight: orientedSize(imageWidth, imageHeight, rotation).height,
    rotation,
    flipHorizontal,
    flipVertical,
    width,
    height,
    lockRatio,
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
    onToggleLock,
    onPreset,
    onApply,
    onRestoreOriginal,
    onDownload,
    onClear,
  };
}
