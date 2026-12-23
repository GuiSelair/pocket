'use client';

import { useRef, type ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  Heading,
  HStack,
  Skeleton,
  Text,
} from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { plumSurfaceCss } from '@/theme/surfaces';

import { useCompressPdfScreen } from './useCompressPdfScreen';

const PREVIEW_CARD_HEIGHT = '360px';
const PREVIEW_FRAME_HEIGHT = '260px';

function PreviewCard({
  testId,
  title,
  children,
}: {
  testId: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Box
      data-testid={testId}
      bg="plum.900"
      borderWidth="1px"
      borderColor="plum.500"
      borderRadius="md"
      p="4"
      h={PREVIEW_CARD_HEIGHT}
      display="flex"
      flexDirection="column"
    >
      <Text
        color="cobalt.300"
        fontFamily="mono"
        fontSize="xs"
        fontWeight="700"
        letterSpacing="0.08em"
        textTransform="uppercase"
      >
        {title}
      </Text>
      {children}
    </Box>
  );
}

function PreviewFrame({
  testId,
  src,
  alt,
  failedLabel,
  failed,
  badge,
}: {
  testId: string;
  src: string | null;
  alt: string;
  failedLabel: string;
  failed: boolean;
  badge?: ReactNode;
}) {
  return (
    <Box
      data-testid={testId}
      mt="3"
      h={PREVIEW_FRAME_HEIGHT}
      w="100%"
      position="relative"
      overflow="hidden"
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
    >
      {src ? (
        <Box position="relative" maxW="100%" maxH="100%" lineHeight="0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            style={{
              display: 'block',
              maxWidth: '100%',
              maxHeight: PREVIEW_FRAME_HEIGHT,
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
            }}
          />
          {badge}
        </Box>
      ) : null}
      {failed ? (
        <Text color="plum.200" lineHeight="short">
          {failedLabel}
        </Text>
      ) : null}
    </Box>
  );
}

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

        {screen.error ? (
          <Alert.Root mt="4" status="warning" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{screen.error}</Alert.Title>
            </Alert.Content>
          </Alert.Root>
        ) : null}

        {screen.fileName && !screen.error ? (
          <>
            <Grid
              mt="6"
              templateColumns={{
                base: '1fr',
                md: 'repeat(2, minmax(0, 1fr))',
              }}
              gap="4"
              alignItems="stretch"
            >
              <PreviewCard testId="before-preview-card" title={copy.before}>
                <PreviewFrame
                  testId="before-pdf-frame"
                  src={screen.originalPreviewUrl}
                  alt={copy.previewAlt}
                  failed={screen.originalPreviewFailed}
                  failedLabel={copy.previewFailed}
                />
                {screen.originalSizeLabel ? (
                  <Text mt="3" color="plum.200">
                    {screen.originalSizeLabel}
                  </Text>
                ) : null}
              </PreviewCard>
              {screen.isProcessing ? (
                <Skeleton
                  data-testid="preview-skeleton"
                  h={PREVIEW_CARD_HEIGHT}
                  borderRadius="md"
                />
              ) : (
                <PreviewCard testId="after-preview-card" title={copy.after}>
                  <PreviewFrame
                    testId="after-pdf-frame"
                    src={screen.resultPreviewUrl}
                    alt={copy.resultAlt}
                    failed={screen.resultPreviewFailed}
                    failedLabel={copy.previewFailed}
                    badge={
                      screen.reductionLabel ? (
                        <Text
                          data-testid="compression-badge"
                          position="absolute"
                          top="2"
                          right="2"
                          px="2"
                          py="1"
                          borderRadius="md"
                          borderWidth="1px"
                          borderColor="plum.400"
                          bg="blackAlpha.800"
                          fontSize="xs"
                          fontWeight="700"
                          lineHeight="short"
                          color={
                            screen.showNotSmaller
                              ? 'orange.200'
                              : screen.reductionLabel === copy.sameSize
                                ? 'brand.cream'
                                : 'green.200'
                          }
                        >
                          {screen.reductionLabel}
                        </Text>
                      ) : null
                    }
                  />
                  {screen.resultSizeLabel ? (
                    <Text mt="3" color="plum.200">
                      {screen.resultSizeLabel}
                    </Text>
                  ) : null}
                </PreviewCard>
              )}
            </Grid>

            {screen.warning ? (
              <Alert.Root mt="4" status="warning" role="alert">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>{screen.warning}</Alert.Title>
                </Alert.Content>
              </Alert.Root>
            ) : null}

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
          </>
        ) : null}
      </Container>
    </Box>
  );
}
