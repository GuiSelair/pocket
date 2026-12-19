import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Link,
  Text,
} from '@chakra-ui/react';
import { ArrowRight } from 'lucide-react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { plumSurfaceCss } from '@/theme/surfaces';

import type { HomePageModel } from './useHomePage';

interface HomeWorkspaceProps {
  home: HomePageModel;
}

function SampleReadout({ home }: HomeWorkspaceProps) {
  const { sample } = home;

  return (
    <Text
      id="wasm"
      tabIndex={-1}
      mt="5"
      px="4"
      py="3"
      bg="bg"
      borderWidth="1px"
      borderColor="border.subtle"
      borderRadius="sm"
      color="cobalt.300"
      fontFamily="mono"
      fontSize="sm"
      scrollMarginTop="4.5rem"
      aria-live="polite"
      overflowWrap="anywhere"
    >
      {sample.fileName}
      {' · '}
      {sample.progress}
      {' · '}
      {sample.elapsed}
      {' · '}
      {sample.sent}
    </Text>
  );
}

export function HomeWorkspace({ home }: HomeWorkspaceProps) {
  return (
    <Box
      as="section"
      id="ferramentas"
      aria-labelledby="workspace-title"
      tabIndex={-1}
      flex="1"
      css={plumSurfaceCss}
      py={{ base: '8', md: '12' }}
      scrollMarginTop="4.5rem"
    >
      <Container maxW="7xl">
        <Box
          borderWidth="1px"
          borderColor="border"
          bg="bg.panel"
          borderRadius="md"
          p={{ base: '5', md: '8' }}
        >
          <Text
            id="workers"
            tabIndex={-1}
            color="cobalt.300"
            fontFamily="mono"
            fontSize="sm"
            fontWeight="500"
            letterSpacing="0.12em"
            textTransform="uppercase"
            scrollMarginTop="4.5rem"
          >
            Worker / processamento em lote
          </Text>
          <Heading
            as="h2"
            id="workspace-title"
            mt="3"
            color="fg"
            fontSize={{ base: '2xl', md: '4xl' }}
            fontWeight="700"
            lineHeight="1.15"
            letterSpacing="-0.03em"
          >
            Processamento pesado fora da main thread
          </Heading>
          <Text mt="3" color="fg" fontSize={{ base: 'md', md: 'lg' }}>
            Interface calma na Ameixa Profunda para uso prolongado sem cansar os
            olhos.
          </Text>
          <SampleReadout home={home} />
          <Flex mt="5" gap="3" wrap="wrap" align="center">
            <Button
              type="button"
              {...cobaltButtonProps}
              h="11"
              px="5"
              onClick={home.runTask}
            >
              Executar tarefa
            </Button>
            <Button asChild {...outlineButtonProps} h="11" px="5">
              <label htmlFor={home.fileInputId}>Escolher arquivo</label>
            </Button>
            <input
              id={home.fileInputId}
              type="file"
              onChange={home.onFileChange}
              style={{
                position: 'absolute',
                width: '1px',
                height: '1px',
                padding: 0,
                margin: '-1px',
                overflow: 'hidden',
                clip: 'rect(0, 0, 0, 0)',
                whiteSpace: 'nowrap',
                border: 0,
              }}
            />
            <Link
              href="#workers"
              color="cobalt.300"
              fontFamily="mono"
              fontSize="sm"
              fontWeight="700"
              letterSpacing="0.08em"
              textTransform="uppercase"
              textDecoration="none"
              _hover={{ textDecoration: 'none', color: 'cobalt.400' }}
            >
              Inspecionar worker
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </Flex>
        </Box>
      </Container>
    </Box>
  );
}
