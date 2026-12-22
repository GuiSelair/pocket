'use client';

import { useCallback, useState } from 'react';

import {
  ADJUSTMENT_KEYS,
  isSameColor,
  NEUTRAL_COLOR,
  type AdjustmentKey,
  type ColorFilter,
  type ColorSettings,
} from '../lib/colorAdjustments';

export function useColorAdjustments() {
  const [draftColor, setDraftColor] = useState<ColorSettings>(NEUTRAL_COLOR);
  const [appliedColor, setAppliedColor] =
    useState<ColorSettings>(NEUTRAL_COLOR);

  const onAdjustmentChange = useCallback(
    (key: AdjustmentKey, value: number) => {
      setDraftColor((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const onFilterChange = useCallback((filter: ColorFilter) => {
    setDraftColor((current) => ({ ...current, filter }));
  }, []);

  const onResetAdjustments = useCallback(() => {
    setDraftColor((current) => {
      const next = { ...current };
      for (const key of ADJUSTMENT_KEYS) next[key] = NEUTRAL_COLOR[key];
      return next;
    });
  }, []);

  const onApplyColor = useCallback(() => {
    setAppliedColor(draftColor);
  }, [draftColor]);

  const resetColor = useCallback(() => {
    setDraftColor(NEUTRAL_COLOR);
    setAppliedColor(NEUTRAL_COLOR);
  }, []);

  return {
    draftColor,
    appliedColor,
    hasPendingColor: !isSameColor(draftColor, appliedColor),
    onAdjustmentChange,
    onFilterChange,
    onResetAdjustments,
    onApplyColor,
    resetColor,
  };
}
