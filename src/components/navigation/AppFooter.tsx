import { Box, Container, Flex, Link, Text } from '@chakra-ui/react';

import { siteConfig } from '@/config/site';
import { plumSurfaceCss } from '@/theme/surfaces';

export function AppFooter() {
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
          <Text fontSize="sm">
            Pocketbox executa operações pesadas no navegador, com workers e
            WASM, sem backend.
          </Text>
          <Link
            href={siteConfig.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Pocketbox no GitHub (abre em uma nova aba)"
            fontFamily="mono"
            fontSize="sm"
            fontWeight="500"
            color="cobalt.300"
            letterSpacing="0.08em"
            textTransform="uppercase"
            textDecoration="none"
            _hover={{ textDecoration: 'none', color: 'cobalt.400' }}
          >
            GitHub
          </Link>
        </Flex>
      </Container>
    </Box>
  );
}
