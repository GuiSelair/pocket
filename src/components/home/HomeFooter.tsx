import { Box, Container, Flex, Text } from '@chakra-ui/react';

import { getMessages } from '@/i18n';
import { plumSurfaceCss } from '@/theme/surfaces';

export function HomeFooter() {
  const copy = getMessages().home.footer;

  return (
    <Box as="footer" css={plumSurfaceCss}>
      <Container maxW="7xl">
        <Flex
          direction={{ base: 'column', md: 'row' }}
          justify="space-between"
          align={{ base: 'flex-start', md: 'center' }}
          gap="2"
          py="4"
        >
          <Text
            color="plum.200"
            fontFamily="mono"
            fontSize="xs"
            fontWeight="500"
            letterSpacing="0.08em"
            textTransform="uppercase"
          >
            {copy.processing}
          </Text>
          <Text
            color="plum.300"
            fontFamily="mono"
            fontSize="xs"
            fontWeight="500"
            letterSpacing="0.08em"
            textTransform="uppercase"
          >
            {copy.stack}
          </Text>
        </Flex>
      </Container>
    </Box>
  );
}
