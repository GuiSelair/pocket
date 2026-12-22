'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  ADJUSTMENT_KEYS,
  isSameColor,
  NEUTRAL_COLOR,
  type AdjustmentKey,
  type ColorFilter,
  type ColorSettings,
} from '../lib/colorAdjustments';

export function useColorAdjustments(debounceMs: number) {
  const [color, setColor] = useState<ColorSettings>(NEUTRAL_COLOR);
  const [settledColor, setSettledColor] =
    useState<ColorSettings>(NEUTRAL_COLOR);

  useEffect(() => {
    const timer = setTimeout(() => setSettledColor(color), debounceMs);
    return () => clearTimeout(timer);
  }, [color, debounceMs]);

  const onAdjustmentChange = useCallback(
    (key: AdjustmentKey, value: number) => {
      setColor((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const onFilterChange = useCallback((filter: ColorFilter) => {
    setColor((current) => ({ ...current, filter }));
  }, []);

  const onResetAdjustments = useCallback(() => {
    setColor((current) => {
      const next = { ...current };
      for (const key of ADJUSTMENT_KEYS) next[key] = NEUTRAL_COLOR[key];
      return next;
    });
  }, []);

  const resetColor = useCallback(() => {
    setColor(NEUTRAL_COLOR);
    setSettledColor(NEUTRAL_COLOR);
  }, []);

  return {
    color,
    settledColor,
    isColorSettling: !isSameColor(color, settledColor),
    onAdjustmentChange,
    onFilterChange,
    onResetAdjustments,
    resetColor,
  };
}
