'use client';

import { useCallback, useId, useState, type ChangeEvent } from 'react';

export interface WorkspaceSample {
  fileName: string;
  progress: string;
  elapsed: string;
  sent: string;
}

export interface HomePageModel {
  fileInputId: string;
  sample: WorkspaceSample;
  runTask: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

const initialSample: WorkspaceSample = {
  fileName: 'modulo-wasm.bin',
  progress: '74%',
  elapsed: '142 ms',
  sent: '0 KB enviados',
};

export function useHomePage(): HomePageModel {
  const fileInputId = useId();
  const [sample, setSample] = useState(initialSample);

  const runTask = useCallback(() => {
    setSample((current) => ({
      ...current,
      progress: '100%',
      elapsed: '142 ms',
      sent: '0 KB enviados',
    }));
  }, []);

  const onFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setSample({
      fileName: file.name,
      progress: '0%',
      elapsed: '0 ms',
      sent: '0 KB enviados',
    });
  }, []);

  return { fileInputId, sample, runTask, onFileChange };
}
