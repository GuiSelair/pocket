'use client';

import { Box } from '@chakra-ui/react';

import { HomeCatalog } from './HomeCatalog';
import { HomeHero } from './HomeHero';
import { useHomeScreen } from './useHomeScreen';

export function HomeScreen() {
  const home = useHomeScreen();

  return (
    <>
      <HomeHero copy={home.copy.home.hero} />
      <Box aria-hidden="true" h="1" bg="brand.cobalt" w="100%" />
      <HomeCatalog home={home} />
    </>
  );
}
