import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

function constant(value: string) {
  return { value: { _light: value, _dark: value } };
}

const gridImage =
  'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), ' +
  'linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)';

const crispRadius = { borderRadius: 'sm' };

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          pink: { value: '#FC3B7F' },
          cream: { value: '#FEF1CF' },
          cobalt: { value: '#0032A8' },
        },
        cobalt: {
          600: { value: '#0032A8' },
          500: { value: '#2956D1' },
          400: { value: '#5C8AFF' },
          300: { value: '#7AA2FF' },
        },
        plum: {
          950: { value: '#241120' },
          900: { value: '#31182C' },
          800: { value: '#402039' },
          700: { value: '#522A4A' },
          600: { value: '#5C3153' },
          500: { value: '#7A426E' },
          300: { value: '#B99FB4' },
          200: { value: '#DFCBB8' },
        },
        status: {
          success: { value: '#4ADE80' },
          warning: { value: '#FBBF24' },
          danger: { value: '#F87171' },
        },
      },
      fonts: {
        brand: {
          value: 'var(--font-brand), system-ui, sans-serif',
        },
        heading: {
          value: 'var(--font-sans), system-ui, sans-serif',
        },
        body: {
          value: 'var(--font-sans), system-ui, sans-serif',
        },
        mono: {
          value: 'var(--font-mono), ui-monospace, monospace',
        },
      },
      radii: {
        none: { value: '0' },
        '2xs': { value: '0' },
        xs: { value: '2px' },
        sm: { value: '2px' },
        md: { value: '4px' },
        lg: { value: '4px' },
        xl: { value: '6px' },
        '2xl': { value: '6px' },
        '3xl': { value: '6px' },
        '4xl': { value: '6px' },
        full: { value: '6px' },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: constant('{colors.plum.950}'),
          subtle: constant('{colors.plum.900}'),
          panel: constant('{colors.plum.900}'),
          muted: constant('{colors.plum.800}'),
          emphasized: constant('{colors.plum.700}'),
          brand: constant('{colors.brand.pink}'),
        },
        fg: {
          DEFAULT: constant('{colors.brand.cream}'),
          muted: constant('{colors.plum.200}'),
          subtle: constant('{colors.plum.300}'),
          success: constant('{colors.status.success}'),
          warning: constant('{colors.status.warning}'),
          error: constant('{colors.status.danger}'),
        },
        border: {
          DEFAULT: constant('{colors.plum.500}'),
          muted: constant('{colors.plum.600}'),
          subtle: constant('{colors.plum.600}'),
          emphasized: constant('{colors.cobalt.400}'),
        },
        accent: {
          solid: constant('{colors.cobalt.600}'),
          contrast: constant('{colors.brand.cream}'),
          fg: constant('{colors.cobalt.300}'),
          muted: constant('{colors.plum.700}'),
          subtle: constant('{colors.plum.800}'),
          emphasized: constant('{colors.cobalt.500}'),
          focusRing: constant('{colors.cobalt.400}'),
          border: constant('{colors.cobalt.400}'),
        },
        brand: {
          solid: constant('{colors.brand.pink}'),
          contrast: constant('{colors.brand.cream}'),
          fg: constant('{colors.brand.cream}'),
          muted: constant('{colors.plum.700}'),
          subtle: constant('{colors.plum.800}'),
          emphasized: constant('{colors.plum.600}'),
          focusRing: constant('{colors.cobalt.400}'),
          border: constant('{colors.cobalt.400}'),
        },
        gray: {
          focusRing: constant('{colors.cobalt.400}'),
        },
      },
      radii: {
        l1: { value: '{radii.xs}' },
        l2: { value: '{radii.sm}' },
        l3: { value: '{radii.md}' },
      },
    },
    recipes: {
      button: {
        base: crispRadius,
        variants: {
          variant: {
            solid: {
              _hover: { bg: 'colorPalette.emphasized' },
            },
          },
        },
      },
      badge: { base: crispRadius },
      input: { base: crispRadius },
      textarea: { base: crispRadius },
      inputAddon: { base: crispRadius },
    },
  },
  globalCss: {
    html: {
      scrollBehavior: 'smooth',
    },
    'html, body': {
      bg: 'bg',
      color: 'fg',
      fontFamily: 'body',
    },
    body: {
      '--header-bg': '#241120',
      '--grid-line': 'rgba(254, 241, 207, 0.05)',
      bgImage: gridImage,
      bgSize: '4rem 4rem',
    },
    'body:has([data-home-hero])': {
      '--header-bg': '#FC3B7F',
      '--grid-line': '#FD5791',
      bgColor: 'brand.pink',
      bgSize: '3rem 3rem',
    },
    '*:focus-visible': {
      outline: '2px solid {colors.cobalt.400}',
      outlineOffset: '2px',
    },
    '::selection': {
      bg: 'brand.cobalt',
      color: 'brand.cream',
    },
    '*::selection': {
      bg: 'brand.cobalt',
      color: 'brand.cream',
    },
  },
});

export const system = createSystem(defaultConfig, config);
