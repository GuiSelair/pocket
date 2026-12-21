'use client';

import { useRef } from 'react';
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

import { useCompressImageScreen } from './useCompressImageScreen';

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

        <HStack mt="6" gap="3" wrap="wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            aria-label={screen.hasImage ? copy.replaceImage : copy.chooseImage}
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
        </HStack>

        {screen.error ? (
          <Text mt="4" color="fg.error" role="alert">
            {screen.error}
          </Text>
        ) : null}

        {screen.fileName ? (
          <Text mt="4" color="brand.cream">
            {copy.fileNameLabel.replace('{name}', screen.fileName)}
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
              templateColumns={{ base: '1fr', md: 'repeat(2, minmax(0, 1fr))' }}
              gap="4"
              alignItems="stretch"
            >
              <Box
                data-testid="before-preview-card"
                bg="plum.900"
                borderWidth="1px"
                borderColor="plum.500"
                borderRadius="md"
                p="4"
                minH="22rem"
                h="100%"
              >
                <Text
                  color="cobalt.300"
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="700"
                  letterSpacing="0.08em"
                  textTransform="uppercase"
                >
                  {copy.before}
                </Text>
                {screen.originalPreviewUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={screen.originalPreviewUrl}
                      alt={copy.previewAlt}
                      style={{
                        marginTop: '0.75rem',
                        maxHeight: '16rem',
                        objectFit: 'contain',
                        maxWidth: '100%',
                      }}
                    />
                  </>
                ) : null}
                {screen.originalSizeLabel ? (
                  <Text mt="3" color="plum.200">
                    {screen.originalSizeLabel}
                  </Text>
                ) : null}
              </Box>
              {screen.isProcessing ? (
                <Skeleton
                  data-testid="preview-skeleton"
                  minH="22rem"
                  h="100%"
                  borderRadius="md"
                />
              ) : (
                <Box
                  data-testid="after-preview-card"
                  bg="plum.900"
                  borderWidth="1px"
                  borderColor="plum.500"
                  borderRadius="md"
                  p="4"
                  minH="22rem"
                  h="100%"
                >
                  <Text
                    color="cobalt.300"
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="700"
                    letterSpacing="0.08em"
                    textTransform="uppercase"
                  >
                    {copy.after}
                  </Text>
                  {screen.resultPreviewUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={screen.resultPreviewUrl}
                        alt={copy.resultAlt}
                        style={{
                          marginTop: '0.75rem',
                          maxHeight: '16rem',
                          objectFit: 'contain',
                          maxWidth: '100%',
                        }}
                      />
                    </>
                  ) : null}
                  {screen.resultSizeLabel ? (
                    <Text mt="3" color="plum.200">
                      {screen.resultSizeLabel}
                    </Text>
                  ) : null}
                  {screen.reductionLabel ? (
                    <Text
                      mt="1"
                      color={
                        screen.showLargerWarning ? 'fg.warning' : 'fg.success'
                      }
                    >
                      {screen.reductionLabel}
                    </Text>
                  ) : null}
                </Box>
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
              {screen.canRevert ? (
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={screen.onRevert}
                >
                  {copy.revert}
                </Button>
              ) : null}
            </HStack>
          </>
        ) : null}
      </Container>
    </Box>
  );
}
