'use client';

import { useEffect } from 'react';

import { trackToolError } from './analytics';
import type { TaskOutcome } from './useLatestTask';

export function useTrackTaskError<Result>(
  outcome: TaskOutcome<Result> | null,
  isPending: boolean,
) {
  useEffect(() => {
    if (isPending || !outcome || outcome.ok) return;
    trackToolError('processing');
  }, [isPending, outcome]);
}
