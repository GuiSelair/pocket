import NextLink from 'next/link';
import { Box, Link } from '@chakra-ui/react';

import { CompactEmblem } from '@/components/brand/CompactEmblem';
import { getMessages } from '@/i18n';

export function BrandLogo() {
  const label = getMessages().header.homeLabel;

  return (
    <Link
      asChild
      aria-label={label}
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      minW="11"
      minH="11"
      width="fit-content"
      justifySelf="start"
      textDecoration="none"
      _hover={{ textDecoration: 'none', opacity: 0.85 }}
    >
      <NextLink href="/">
        <Box w="10" h="auto">
          <CompactEmblem />
        </Box>
      </NextLink>
    </Link>
  );
}
