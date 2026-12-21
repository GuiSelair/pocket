import NextLink from 'next/link';
import { Box, HStack, Link, Text } from '@chakra-ui/react';

import { PocketMark } from '@/components/brand/PocketMark';
import { getMessages } from '@/i18n';

export function BrandLogo() {
  const copy = getMessages().header;

  return (
    <Link
      asChild
      aria-label={copy.homeLabel}
      display="inline-flex"
      alignItems="center"
      minH="11"
      width="fit-content"
      textDecoration="none"
      _hover={{ textDecoration: 'none', opacity: 0.85 }}
    >
      <NextLink href="/">
        <HStack gap="3" align="center">
          <Box w="11" flexShrink={0}>
            <PocketMark size={44} />
          </Box>
          <Text
            as="span"
            color="brand.cream"
            fontFamily="brand"
            fontSize="2xl"
            fontWeight="700"
            letterSpacing="-0.04em"
            lineHeight="1"
            textTransform="lowercase"
          >
            {copy.brandName}
          </Text>
        </HStack>
      </NextLink>
    </Link>
  );
}
