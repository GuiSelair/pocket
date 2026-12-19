import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('hero motion', () => {
  it('disables float and twinkle when reduced motion is preferred', () => {
    const css = readFileSync('src/components/home/heroMotion.css', 'utf8');

    expect(css).toContain('@keyframes pocket-float');
    expect(css).toContain('translateY(-9px)');
    expect(css).toContain('@keyframes pocket-twinkle');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('@keyframes pocket-drift');
    expect(css).toContain('@keyframes pocket-load');
    expect(css).toContain('animation: none');
    expect(css).toContain('.hero-doodle');
    expect(css).toContain('.hero-doodle-icon');
    expect(css).toContain('@media (min-width: 48em)');
    expect(css).toContain('width: 60px');
    expect(css).toContain('.hero-load-spin');
  });
});
