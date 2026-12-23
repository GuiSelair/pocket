import { Box, Container, Flex, Link } from '@chakra-ui/react';

import { siteConfig } from '@/config/site';
import { getMessages } from '@/i18n';
import { trackOutboundClick } from '@/lib/analytics';
import { plumSurfaceCss } from '@/theme/surfaces';

function handleGithubClick() {
  trackOutboundClick('github');
}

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
          justify="flex-end"
          align={{ base: 'flex-start', sm: 'center' }}
          gap="3"
          py="4"
          minH="16"
        >
          <Link
            href={siteConfig.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={copy.githubLabel}
            onClick={handleGithubClick}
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
