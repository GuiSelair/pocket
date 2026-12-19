import { Box } from '@chakra-ui/react';

import { BrandLogo } from './BrandLogo';

export function AppHeader() {
  return (
    <Box
      as="header"
      position="sticky"
      top="0"
      zIndex="sticky"
      bg="var(--header-bg)"
      color="brand.cream"
    >
      <Box maxW="7xl" mx="auto" px={{ base: '4', md: '6' }}>
        <Box minH="16" display="flex" alignItems="center">
          <BrandLogo />
        </Box>
      </Box>
    </Box>
  );
}
