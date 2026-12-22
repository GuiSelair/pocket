'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  clearImageStore,
  loadImageSession,
  revertToOriginalImage,
  saveOriginalImage,
  type ImageSession,
  type StoredImage,
} from '../lib/imageStore';

export type ImageContinuityStatus = 'loading' | 'prompt' | 'ready' | 'empty';

export interface ImageContinuityModel {
  status: ImageContinuityStatus;
  session: ImageSession | null;
  workingImage: StoredImage | null;
  previewUrl: string | null;
  continueCurrent: () => Promise<StoredImage | null>;
  useOriginal: () => Promise<StoredImage | null>;
  chooseAnother: () => void;
  startFromFile: (file: File) => Promise<StoredImage>;
  clear: () => Promise<void>;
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

export function useImageContinuity(): ImageContinuityModel {
  const [status, setStatus] = useState<ImageContinuityStatus>('loading');
  const [session, setSession] = useState<ImageSession | null>(null);
  const [workingImage, setWorkingImage] = useState<StoredImage | null>(null);
  const previewUrl = useObjectUrl(
    status === 'prompt' ? (session?.current.blob ?? null) : null,
  );

  useEffect(() => {
    let cancelled = false;

    loadImageSession().then((loaded) => {
      if (cancelled) return;
      if (!loaded) {
        setSession(null);
        setWorkingImage(null);
        setStatus('empty');
        return;
      }
      setSession(loaded);
      setStatus('prompt');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const continueCurrent = useCallback(async () => {
    if (!session) return null;
    setWorkingImage(session.current);
    setStatus('ready');
    return session.current;
  }, [session]);

  const useOriginal = useCallback(async () => {
    if (!session) return null;
    const restored = await revertToOriginalImage();
    setSession(restored);
    setWorkingImage(restored.original);
    setStatus('ready');
    return restored.original;
  }, [session]);

  const chooseAnother = useCallback(() => {
    setWorkingImage(null);
    setStatus('empty');
  }, []);

  const startFromFile = useCallback(async (file: File) => {
    const next = await saveOriginalImage(file);
    setSession(next);
    setWorkingImage(next.original);
    setStatus('ready');
    return next.original;
  }, []);

  const clear = useCallback(async () => {
    await clearImageStore();
    setSession(null);
    setWorkingImage(null);
    setStatus('empty');
  }, []);

  return {
    status,
    session,
    workingImage,
    previewUrl,
    continueCurrent,
    useOriginal,
    chooseAnother,
    startFromFile,
    clear,
  };
}
