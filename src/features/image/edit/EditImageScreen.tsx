'use client';

import { useRef, type ReactNode } from 'react';
import {
  Box,
  Button,
  Container,
  Field,
  Grid,
  Heading,
  HStack,
  Input,
  Skeleton,
  Text,
} from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { plumSurfaceCss } from '@/theme/surfaces';

import { CROP_ASPECTS } from '../lib/cropGeometry';
import { ImageContinuity } from '../session/ImageContinuity';
import { ImageToolLinks } from '../session/ImageToolLinks';
import { ImageCropper } from './ImageCropper';
import { useEditImageScreen } from './useEditImageScreen';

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
  rotation,
  flipHorizontal,
  flipVertical,
}: {
  testId: string;
  src: string | null;
  alt: string;
  rotation?: number;
  flipHorizontal?: boolean;
  flipVertical?: boolean;
}) {
  return (
    <Box
      data-testid={testId}
      data-rotation={rotation === undefined ? undefined : String(rotation)}
      data-flip-horizontal={
        flipHorizontal === undefined ? undefined : String(flipHorizontal)
      }
      data-flip-vertical={
        flipVertical === undefined ? undefined : String(flipVertical)
      }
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
        // eslint-disable-next-line @next/next/no-img-element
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
      ) : null}
    </Box>
  );
}

export function EditImageScreen() {
  const screen = useEditImageScreen();
  const copy = screen.copy;
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleChooseImage() {
    fileInputRef.current?.click();
  }

  function handleChooseAnother() {
    screen.onChooseAnother();
    fileInputRef.current?.click();
  }

  function handleWidthChange(event: { target: { value: string } }) {
    screen.onWidthChange(Number(event.target.value));
  }

  function handleHeightChange(event: { target: { value: string } }) {
    screen.onHeightChange(Number(event.target.value));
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
          {screen.showContinuity ? null : (
            <Button
              type="button"
              {...cobaltButtonProps}
              h="11"
              px="4"
              onClick={handleChooseImage}
            >
              {screen.hasImage ? copy.replaceImage : copy.chooseImage}
            </Button>
          )}
          {screen.hasImage && screen.fileName ? (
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

        {screen.showContinuity ? (
          <ImageContinuity
            copy={screen.continuityCopy}
            previewUrl={screen.continuityPreviewUrl}
            fileName={screen.fileName ?? ''}
            onContinue={screen.onContinueCurrent}
            onRestoreOriginal={screen.onRestoreFromContinuity}
            onChooseAnother={handleChooseAnother}
          />
        ) : null}

        {screen.hasImage ? (
          <Box
            data-testid="edit-draft-state"
            data-rotation={String(screen.rotation)}
            data-flip-horizontal={String(screen.flipHorizontal)}
            data-flip-vertical={String(screen.flipVertical)}
          >
            <Box mt="8">
              <Text color="brand.cream" fontWeight="700">
                {copy.cropLabel}
              </Text>
              <HStack mt="3" gap="2" wrap="wrap">
                <Button
                  type="button"
                  {...(screen.cropAspect === 'free'
                    ? cobaltButtonProps
                    : outlineButtonProps)}
                  onClick={() => screen.onCropAspectChange('free')}
                >
                  {copy.cropFree}
                </Button>
                {CROP_ASPECTS.map((aspect) => (
                  <Button
                    key={aspect}
                    type="button"
                    {...(screen.cropAspect === aspect
                      ? cobaltButtonProps
                      : outlineButtonProps)}
                    onClick={() => screen.onCropAspectChange(aspect)}
                  >
                    {aspect}
                  </Button>
                ))}
              </HStack>
              {screen.cropPreviewUrl ? (
                <Box mt="4">
                  <ImageCropper
                    src={screen.cropPreviewUrl}
                    alt={copy.previewAlt}
                    crop={screen.crop}
                    aspect={screen.cropAspect}
                    imageWidth={screen.imageWidth}
                    imageHeight={screen.imageHeight}
                    onCropChange={screen.onCropChange}
                  />
                </Box>
              ) : null}
            </Box>

            <HStack mt="6" gap="2" wrap="wrap">
              <Button
                type="button"
                {...outlineButtonProps}
                onClick={screen.onRotateLeft}
              >
                {copy.rotateLeft}
              </Button>
              <Button
                type="button"
                {...outlineButtonProps}
                onClick={screen.onRotateRight}
              >
                {copy.rotateRight}
              </Button>
              <Button
                type="button"
                {...outlineButtonProps}
                onClick={screen.onFlipHorizontal}
              >
                {copy.flipHorizontal}
              </Button>
              <Button
                type="button"
                {...outlineButtonProps}
                onClick={screen.onFlipVertical}
              >
                {copy.flipVertical}
              </Button>
            </HStack>

            <Box mt="6">
              <Text color="brand.cream" fontWeight="700">
                {copy.resizeLabel}
              </Text>
              <HStack mt="3" gap="3" wrap="wrap" align="end">
                <Field.Root maxW="8rem">
                  <Field.Label color="plum.200">{copy.widthLabel}</Field.Label>
                  <Input
                    type="number"
                    min={1}
                    value={screen.width}
                    onChange={handleWidthChange}
                    bg="plum.900"
                    color="brand.cream"
                    borderColor="plum.500"
                  />
                </Field.Root>
                <Field.Root maxW="8rem">
                  <Field.Label color="plum.200">{copy.heightLabel}</Field.Label>
                  <Input
                    type="number"
                    min={1}
                    value={screen.height}
                    onChange={handleHeightChange}
                    bg="plum.900"
                    color="brand.cream"
                    borderColor="plum.500"
                  />
                </Field.Root>
                <Button
                  type="button"
                  {...(screen.lockRatio
                    ? cobaltButtonProps
                    : outlineButtonProps)}
                  aria-pressed={screen.lockRatio}
                  onClick={screen.onToggleLock}
                >
                  {screen.lockRatio ? copy.lockRatio : copy.unlockRatio}
                </Button>
              </HStack>
              <HStack mt="3" gap="2" wrap="wrap">
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={() => screen.onPreset('instagram-post')}
                >
                  {copy.presetInstagram}
                </Button>
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={() => screen.onPreset('stories-reels')}
                >
                  {copy.presetStories}
                </Button>
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={() => screen.onPreset('youtube-cover')}
                >
                  {copy.presetYoutube}
                </Button>
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={() => screen.onPreset('full-hd')}
                >
                  {copy.presetFullHd}
                </Button>
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={() => screen.onPreset('web-light')}
                >
                  {copy.presetWeb}
                </Button>
              </HStack>
            </Box>

            <Grid
              mt="6"
              templateColumns={{ base: '1fr', md: 'repeat(2, minmax(0, 1fr))' }}
              gap="4"
              alignItems="stretch"
            >
              <PreviewCard testId="current-preview-card" title={copy.current}>
                <PreviewFrame
                  testId="current-image-frame"
                  src={screen.currentPreviewUrl}
                  alt={copy.previewAlt}
                />
                {screen.currentSizeLabel ? (
                  <Text mt="3" color="plum.200">
                    {screen.currentSizeLabel}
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
                <PreviewCard testId="preview-preview-card" title={copy.preview}>
                  <PreviewFrame
                    testId="edit-preview"
                    src={screen.resultPreviewUrl}
                    alt={copy.resultAlt}
                    rotation={screen.rotation}
                    flipHorizontal={screen.flipHorizontal}
                    flipVertical={screen.flipVertical}
                  />
                  {screen.resultSizeLabel ? (
                    <Text mt="3" color="plum.200">
                      {screen.resultSizeLabel}
                    </Text>
                  ) : null}
                </PreviewCard>
              )}
            </Grid>

            <HStack mt="6" gap="3" wrap="wrap">
              <Button
                type="button"
                {...cobaltButtonProps}
                onClick={screen.onApply}
                disabled={!screen.canApply}
              >
                {copy.apply}
              </Button>
              {screen.canRestoreOriginal ? (
                <Button
                  type="button"
                  {...outlineButtonProps}
                  onClick={screen.onRestoreOriginal}
                >
                  {copy.restoreOriginal}
                </Button>
              ) : null}
            </HStack>

            <HStack mt="4" gap="3" wrap="wrap">
              <Button
                type="button"
                {...cobaltButtonProps}
                onClick={screen.onDownload}
                disabled={!screen.hasImage}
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

            <ImageToolLinks currentHref="/edit-image" />
          </Box>
        ) : null}
      </Container>
    </Box>
  );
}
