import Image from 'next/image';
import { Box } from '@chakra-ui/react';

import { CompactStars } from './HeroStars';
import { HeroDoodles } from './HeroDoodles';

export function IsometricCompact() {
  return (
    <Box position="relative" px={{ base: '4', md: '6' }} py="2">
      <CompactStars />
      <HeroDoodles />
      <Image
        className="hero-compact-float"
        src="/brand/pocket-hero-compact.png"
        alt=""
        width={615}
        height={804}
        unoptimized
        style={{
          imageRendering: 'pixelated',
          width: '100%',
          height: 'auto',
          display: 'block',
        }}
      />
    </Box>
  );
}
