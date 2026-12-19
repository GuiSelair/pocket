import { Box, Container, Flex, Link, Text } from '@chakra-ui/react';

import { siteConfig } from '@/config/site';
import { getMessages } from '@/i18n';
import { plumSurfaceCss } from '@/theme/surfaces';

export function AppFooter() {
  const copy = getMessages().internalFooter;

  return (
    <Box
      as="footer"
      id="sobre"
      tabIndex={-1}
      css={plumSurfaceCss}
      scrollMarginTop="4.5rem"
    >
      <Container maxW="7xl">
        <Flex
          direction={{ base: 'column', sm: 'row' }}
          justify="space-between"
          align={{ base: 'flex-start', sm: 'center' }}
          gap="3"
          py="4"
          minH="16"
        >
          <Text fontSize="sm">{copy.summary}</Text>
          <Link
            href={siteConfig.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={copy.githubLabel}
            fontFamily="mono"
            fontSize="sm"
            fontWeight="500"
            color="cobalt.300"
            letterSpacing="0.08em"
            textTransform="uppercase"
            textDecoration="none"
            _hover={{ textDecoration: 'none', color: 'cobalt.400' }}
          >
            {copy.github}
          </Link>
        </Flex>
      </Container>
    </Box>
  );
}
