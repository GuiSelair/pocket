import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('hero mobile layout', () => {
  it('keeps the compact smaller on mobile and moves the file icon off the title', () => {
    const hero = readFileSync('src/components/home/HomeHero.tsx', 'utf8');
    const doodles = readFileSync(
      'src/components/brand/HeroDoodles.tsx',
      'utf8',
    );

    expect(hero).toContain(
      "maxW={{ base: '12.5rem', md: '24rem', lg: '28rem' }}",
    );
    expect(hero).toContain("gap={{ base: '5', lg: '6' }}");
    expect(doodles).toContain("top: { base: '3%', lg: '8%' }");
    expect(doodles).toContain("left: { base: '5%', lg: '34%' }");
  });
});
