import { describe, expect, it } from 'vitest';

import { system } from './system';

describe('design system theme', () => {
  it('defines brand, cobalt, plum and status colors', () => {
    expect(system.token('colors.brand.pink')).toBe('#FC3B7F');
    expect(system.token('colors.brand.cream')).toBe('#FEF1CF');
    expect(system.token('colors.brand.cobalt')).toBe('#0032A8');
    expect(system.token('colors.cobalt.600')).toBe('#0032A8');
    expect(system.token('colors.cobalt.500')).toBe('#2956D1');
    expect(system.token('colors.cobalt.400')).toBe('#5C8AFF');
    expect(system.token('colors.cobalt.300')).toBe('#7AA2FF');
    expect(system.token('colors.plum.950')).toBe('#241120');
    expect(system.token('colors.plum.900')).toBe('#31182C');
    expect(system.token('colors.plum.800')).toBe('#402039');
    expect(system.token('colors.plum.700')).toBe('#522A4A');
    expect(system.token('colors.plum.600')).toBe('#5C3153');
    expect(system.token('colors.plum.500')).toBe('#7A426E');
    expect(system.token('colors.plum.300')).toBe('#B99FB4');
    expect(system.token('colors.plum.200')).toBe('#DFCBB8');
    expect(system.token('colors.status.success')).toBe('#4ADE80');
    expect(system.token('colors.status.warning')).toBe('#FBBF24');
    expect(system.token('colors.status.danger')).toBe('#F87171');
  });

  it('keeps corners crisp', () => {
    expect(system.token('radii.none')).toBe('0');
    expect(system.token('radii.xs')).toBe('2px');
    expect(system.token('radii.sm')).toBe('2px');
    expect(system.token('radii.md')).toBe('4px');
    expect(system.token('radii.lg')).toBe('4px');
    expect(system.token('radii.xl')).toBe('6px');
    expect(system.token('radii.full')).toBe('6px');
  });

  it('maps typography to the next font variables', () => {
    expect(system.token('fonts.brand')).toContain('--font-brand');
    expect(system.token('fonts.heading')).toContain('--font-sans');
    expect(system.token('fonts.body')).toContain('--font-sans');
    expect(system.token('fonts.mono')).toContain('--font-mono');
  });

  it('switches the home surface, focus ring and selection', () => {
    const globalCss = system._config.globalCss as unknown as Record<
      string,
      Record<string, string>
    >;
    const home = globalCss['body:has([data-home-hero])'];

    expect(globalCss.body?.['--header-bg']).toBe('#241120');
    expect(globalCss.body?.['--grid-line']).toBe('rgba(254, 241, 207, 0.05)');
    expect(home?.bgColor).toBe('brand.pink');
    expect(home?.['--header-bg']).toBe('#FC3B7F');
    expect(home?.['--grid-line']).toBe('rgba(254, 241, 207, 0.14)');
    expect(globalCss['*:focus-visible']?.outline).toBe(
      '2px solid {colors.cobalt.400}',
    );
    expect(globalCss['*:focus-visible']?.outlineOffset).toBe('2px');
    expect(globalCss['*::selection']?.bg).toBe('brand.cobalt');
    expect(globalCss['*::selection']?.color).toBe('brand.cream');
  });
});
