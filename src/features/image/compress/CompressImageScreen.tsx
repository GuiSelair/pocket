'use client';

import { useRef, type ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Flex,
  Grid,
  Heading,
  HStack,
  Skeleton,
  Slider,
  Text,
} from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { plumSurfaceCss } from '@/theme/surfaces';

import { ImageContinuityPrompt } from '../continuity/ImageContinuityPrompt';
import { ImageToolShortcuts } from '../continuity/ImageToolShortcuts';
import { useCompressImageScreen } from './useCompressImageScreen';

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
  badge,
}: {
  testId: string;
  src: string | null;
  alt: string;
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
    </Box>
  );
}

export function CompressImageScreen() {
  const screen = useCompressImageScreen();
  const copy = screen.copy;
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSliderChange(details: { value: number[] }) {
    screen.onQualityChange(details.value[0] ?? screen.quality);
  }

  function handleChooseImage() {
    fileInputRef.current?.click();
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

        {screen.showContinuityPrompt && screen.continuityFileName ? (
          <ImageContinuityPrompt
            previewUrl={screen.continuityPreviewUrl}
            fileName={screen.continuityFileName}
            onContinueCurrent={screen.onContinueCurrent}
            onUseOriginal={screen.onUseOriginal}
            onChooseAnother={screen.onChooseAnother}
          />
        ) : null}

        {!screen.isLoadingSession && !screen.showContinuityPrompt ? (
          <>
            <HStack
              data-testid="file-name-row"
              mt="6"
              gap="3"
              wrap="wrap"
              align="center"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                aria-label={
                  screen.hasImage ? copy.replaceImage : copy.chooseImage
                }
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
                onClick={handleChooseImage}
              >
                {screen.hasImage ? copy.replaceImage : copy.chooseImage}
              </Button>
              {screen.fileName ? (
                <Text
                  color="brand.cream"
                  minW="0"
                  maxW="100%"
                  overflowWrap="anywhere"
                >
                  {copy.fileNameLabel.replace('{name}', '')}
                  <Text as="strong" fontWeight="bold">
                    {screen.fileName}
                  </Text>
                </Text>
              ) : null}
            </HStack>

            {screen.error ? (
              <Text mt="4" color="fg.error" role="alert">
                {screen.error}
              </Text>
            ) : null}

            {screen.hasImage ? (
              <>
                <Box mt="8">
                  <Slider.Root
                    min={10}
                    max={100}
                    step={1}
                    value={[screen.quality]}
                    onValueChange={handleSliderChange}
                  >
                    <Flex justify="space-between" mb="2">
                      <Slider.Label color="brand.cream">
                        {copy.qualityLabel}
                      </Slider.Label>
                      <Text color="plum.200">
                        {copy.qualityValue.replace(
                          '{value}',
                          String(screen.quality),
                        )}
                      </Text>
                    </Flex>
                    <Slider.Control>
                      <Slider.Track bg="plum.700">
                        <Slider.Range bg="cobalt.400" />
                      </Slider.Track>
                      <Slider.Thumb index={0} bg="brand.cream">
                        <Slider.HiddenInput />
                      </Slider.Thumb>
                    </Slider.Control>
                  </Slider.Root>
                  <HStack mt="4" gap="2" wrap="wrap">
                    <Button
                      type="button"
                      {...outlineButtonProps}
                      onClick={screen.onLighter}
                    >
                      {copy.lighter}
                    </Button>
                    <Button
                      type="button"
                      {...outlineButtonProps}
                      onClick={screen.onBalanced}
                    >
                      {copy.balanced}
                    </Button>
                    <Button
                      type="button"
                      {...outlineButtonProps}
                      onClick={screen.onHighQuality}
                    >
                      {copy.highQuality}
                    </Button>
                  </HStack>
                </Box>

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
                      testId="before-image-frame"
                      src={screen.originalPreviewUrl}
                      alt={copy.previewAlt}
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
                        testId="after-image-frame"
                        src={screen.resultPreviewUrl}
                        alt={copy.resultAlt}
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
                                screen.showLargerWarning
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

                {screen.showLargerWarning ? (
                  <Alert.Root mt="4" status="warning" role="alert">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>{copy.largerResult}</Alert.Title>
                    </Alert.Content>
                  </Alert.Root>
                ) : null}

                <HStack mt="6" gap="3" wrap="wrap">
                  <Button
                    type="button"
                    {...cobaltButtonProps}
                    onClick={screen.onDownload}
                    disabled={!screen.resultPreviewUrl}
                  >
                    {copy.download}
                  </Button>
                  <Button
                    type="button"
                    {...outlineButtonProps}
                    onClick={screen.onClear}
                  >
                    {copy.clearImage}
                  </Button>
                </HStack>

                {screen.resultPreviewUrl && !screen.isProcessing ? (
                  <ImageToolShortcuts
                    currentToolId="compress-image"
                    onContinue={screen.onContinueToTool}
                  />
                ) : null}
              </>
            ) : null}
          </>
        ) : null}
      </Container>
    </Box>
  );
}
