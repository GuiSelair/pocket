import type { ButtonProps } from '@chakra-ui/react';

const monoButton = {
  borderRadius: 'sm',
  fontFamily: 'mono',
  fontWeight: '700',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
} as const;

export const creamButtonProps: ButtonProps = {
  ...monoButton,
  bg: 'brand.cream',
  color: 'brand.cobalt',
  _hover: { bg: 'brand.cream', filter: 'brightness(0.95)' },
  _active: { bg: 'brand.cream', filter: 'brightness(0.9)' },
};

export const cobaltButtonProps: ButtonProps = {
  ...monoButton,
  colorPalette: 'accent',
  variant: 'solid',
  _hover: { bg: 'cobalt.500' },
  _active: { bg: 'cobalt.500' },
};

export const outlineButtonProps: ButtonProps = {
  ...monoButton,
  variant: 'outline',
  borderColor: 'cobalt.400',
  color: 'brand.cream',
  bg: 'transparent',
  _hover: { bg: 'plum.800' },
};
