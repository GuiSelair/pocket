'use client';

import { useCallback } from 'react';
import { Box, Button, HStack, Slider, Stack } from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import type { Messages } from '@/i18n';

import {
  ADJUSTMENT_KEYS,
  ADJUSTMENT_LIMIT,
  COLOR_FILTERS,
  hasAdjustments,
  type AdjustmentKey,
  type ColorFilter,
  type ColorSettings,
} from '../lib/colorAdjustments';

interface AdjustmentSliderProps {
  adjustment: AdjustmentKey;
  label: string;
  value: number;
  onChange: (adjustment: AdjustmentKey, value: number) => void;
}

function AdjustmentSlider({
  adjustment,
  label,
  value,
  onChange,
}: AdjustmentSliderProps) {
  const handleValueChange = useCallback(
    (details: { value: number[] }) => onChange(adjustment, details.value[0]),
    [adjustment, onChange],
  );

  return (
    <Slider.Root
      min={-ADJUSTMENT_LIMIT}
      max={ADJUSTMENT_LIMIT}
      origin="center"
      colorPalette="accent"
      value={[value]}
      onValueChange={handleValueChange}
    >
      <HStack justify="space-between">
        <Slider.Label color="plum.200">{label}</Slider.Label>
        <Slider.ValueText color="brand.cream" />
      </HStack>
      <Slider.Control>
        <Slider.Track>
          <Slider.Range />
        </Slider.Track>
        <Slider.Thumbs />
      </Slider.Control>
    </Slider.Root>
  );
}

interface FilterButtonProps {
  filter: ColorFilter;
  label: string;
  isSelected: boolean;
  onSelect: (filter: ColorFilter) => void;
}

function FilterButton({
  filter,
  label,
  isSelected,
  onSelect,
}: FilterButtonProps) {
  const handleClick = useCallback(() => onSelect(filter), [filter, onSelect]);

  return (
    <Button
      type="button"
      size="xs"
      {...(isSelected ? cobaltButtonProps : outlineButtonProps)}
      aria-pressed={isSelected}
      onClick={handleClick}
    >
      {label}
    </Button>
  );
}

interface ColorPanelProps {
  copy: Messages['home']['edit'];
  color: ColorSettings;
  canApply: boolean;
  onAdjustmentChange: (adjustment: AdjustmentKey, value: number) => void;
  onFilterChange: (filter: ColorFilter) => void;
  onResetAdjustments: () => void;
  onApply: () => void;
}

export function ColorPanel({
  copy,
  color,
  canApply,
  onAdjustmentChange,
  onFilterChange,
  onResetAdjustments,
  onApply,
}: ColorPanelProps) {
  return (
    <Stack gap="5">
      <HStack role="group" aria-label={copy.filtersLabel} gap="2" wrap="wrap">
        {COLOR_FILTERS.map((filter) => (
          <FilterButton
            key={filter}
            filter={filter}
            label={copy.filters[filter]}
            isSelected={color.filter === filter}
            onSelect={onFilterChange}
          />
        ))}
      </HStack>

      {ADJUSTMENT_KEYS.map((adjustment) => (
        <Box key={adjustment}>
          <AdjustmentSlider
            adjustment={adjustment}
            label={copy.adjustments[adjustment]}
            value={color[adjustment]}
            onChange={onAdjustmentChange}
          />
        </Box>
      ))}

      <HStack gap="3" wrap="wrap">
        <Button
          type="button"
          size="xs"
          {...cobaltButtonProps}
          onClick={onApply}
          disabled={!canApply}
        >
          {copy.apply}
        </Button>
        <Button
          type="button"
          size="xs"
          {...outlineButtonProps}
          onClick={onResetAdjustments}
          disabled={!hasAdjustments(color)}
        >
          {copy.resetAdjustments}
        </Button>
      </HStack>
    </Stack>
  );
}
