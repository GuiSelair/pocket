'use client';

import { useRef } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Text,
} from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { plumSurfaceCss } from '@/theme/surfaces';

import { useCompressPdfScreen } from './useCompressPdfScreen';

export function CompressPdfScreen() {
  const screen = useCompressPdfScreen();
  const { copy } = screen;
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChooseFile() {
    inputRef.current?.click();
  }

  return (
    <Box css={plumSurfaceCss} py={{ base: '8', md: '10' }} flex="1">
      <Container maxW="5xl">
        <Heading
          as="h1"
          color="brand.cream"
          fontSize={{ base: '3xl', md: '4xl' }}
          fontWeight="700"
          letterSpacing="-0.03em"
        >
          {copy.title}
        </Heading>
        <Text mt="3" color="plum.200" maxW="36rem">
          {copy.description}
        </Text>

        <HStack mt="6" gap="3" wrap="wrap" align="center">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            aria-label={screen.fileName ? copy.replaceFile : copy.chooseFile}
            tabIndex={-1}
            disabled={screen.isProcessing}
            onChange={screen.onFileChange}
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              overflow: 'hidden',
              clip: 'rect(0 0 0 0)',
            }}
          />
          <Button
            type="button"
            {...cobaltButtonProps}
            h="11"
            px="4"
            disabled={screen.isProcessing}
            onClick={handleChooseFile}
          >
            {screen.fileName ? copy.replaceFile : copy.chooseFile}
          </Button>
          {screen.fileName || screen.error ? (
            <Button
              type="button"
              {...outlineButtonProps}
              h="11"
              px="4"
              onClick={screen.onClear}
            >
              {copy.clear}
            </Button>
          ) : null}
        </HStack>

        {screen.fileName ? (
          <Text mt="4" color="brand.cream" overflowWrap="anywhere">
            {copy.fileNameLabel.replace('{name}', '')}
            <Text as="strong" fontWeight="bold">
              {screen.fileName}
            </Text>
          </Text>
        ) : null}

        {screen.isProcessing ? (
          <Text mt="3" color="plum.200" role="status">
            {copy.compressing}
          </Text>
        ) : null}

        {screen.error ? (
          <Alert.Root mt="4" status="warning" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{screen.error}</Alert.Title>
            </Alert.Content>
          </Alert.Root>
        ) : null}

        {screen.warning ? (
          <Alert.Root mt="4" status="warning" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{screen.warning}</Alert.Title>
            </Alert.Content>
          </Alert.Root>
        ) : null}

        {screen.originalSizeLabel ? (
          <Text mt="4" color="plum.200">
            {copy.originalSize.replace('{size}', screen.originalSizeLabel)}
          </Text>
        ) : null}
        {screen.resultSizeLabel ? (
          <Text mt="1" color="plum.200">
            {copy.resultSize.replace('{size}', screen.resultSizeLabel)}
          </Text>
        ) : null}

        {screen.fileName && !screen.error ? (
          <Button
            type="button"
            {...cobaltButtonProps}
            mt="6"
            h="11"
            px="6"
            disabled={!screen.canDownload}
            onClick={screen.onDownload}
          >
            {copy.download}
          </Button>
        ) : null}
      </Container>
    </Box>
  );
}
