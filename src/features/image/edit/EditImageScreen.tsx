'use client';

import { useRef, type ReactNode } from 'react';
import {
  Box,
  Button,
  Collapsible,
  Container,
  Field,
  Grid,
  Heading,
  HStack,
  Input,
  Portal,
  Skeleton,
  Tabs,
  Text,
  Tooltip,
} from '@chakra-ui/react';
import {
  FlipHorizontal,
  FlipVertical,
  Lock,
  LockOpen,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { plumSurfaceCss } from '@/theme/surfaces';

import { ImageContinuityPrompt } from '../continuity/ImageContinuityPrompt';
import { CROP_ASPECTS } from '../lib/cropGeometry';
import { ColorPanel } from './ColorPanel';
import { ImageCropper } from './ImageCropper';
import { useEditImageScreen } from './useEditImageScreen';

const PREVIEW_FRAME_HEIGHT = '320px';

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip.Root openDelay={200}>
      <Tooltip.Trigger asChild>
        <Button
          type="button"
          {...outlineButtonProps}
          aria-label={label}
          onClick={onClick}
          px="3"
        >
          {children}
        </Button>
      </Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content>{label}</Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  );
}

function PreviewFrame({
  testId,
  src,
  alt,
  filter,
}: {
  testId: string;
  src: string | null;
  alt: string;
  filter?: { id: string; values: string } | null;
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
      {filter ? (
        <svg width="0" height="0" aria-hidden="true" focusable="false">
          <filter id={filter.id} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={filter.values} />
          </filter>
        </svg>
      ) : null}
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
            filter: filter ? `url(#${filter.id})` : undefined,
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
    screen.onWidthChange(event.target.value);
  }

  function handleHeightChange(event: { target: { value: string } }) {
    screen.onHeightChange(event.target.value);
  }

  return (
    <Box css={plumSurfaceCss} py={{ base: '8', md: '10' }} flex="1">
      <Container maxW="6xl">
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

        {screen.showContinuity ? (
          <ImageContinuityPrompt
            previewUrl={screen.continuityPreviewUrl}
            fileName={screen.fileName ?? ''}
            onContinueCurrent={screen.onContinueCurrent}
            onUseOriginal={screen.onRestoreFromContinuity}
            onChooseAnother={handleChooseAnother}
          />
        ) : null}

        {screen.isLoadingSession || screen.showContinuity ? null : (
          <>
            <HStack
              data-testid="file-name-row"
              mt="6"
              gap="3"
              wrap="wrap"
              align="center"
            >
              <Button
                type="button"
                {...cobaltButtonProps}
                h="11"
                px="4"
                onClick={handleChooseImage}
              >
                {screen.hasImage ? copy.replaceImage : copy.chooseImage}
              </Button>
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
          </>
        )}

        {screen.hasImage ? (
          <Grid
            data-testid="edit-draft-state"
            data-rotation={String(screen.rotation)}
            data-flip-horizontal={String(screen.flipHorizontal)}
            data-flip-vertical={String(screen.flipVertical)}
            mt="8"
            templateColumns={{
              base: '1fr',
              lg: 'minmax(0, 1fr) minmax(0, 1fr)',
            }}
            gap="6"
            alignItems="start"
          >
            <Tabs.Root
              defaultValue="crop"
              variant="enclosed"
              fitted
              order={{ base: 2, lg: 1 }}
            >
              <Tabs.List>
                <Tabs.Trigger value="crop">{copy.cropLabel}</Tabs.Trigger>
                <Tabs.Trigger value="resize">{copy.resizeLabel}</Tabs.Trigger>
                <Tabs.Trigger value="color">{copy.colorLabel}</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="crop" pt="4">
                <HStack gap="2" wrap="wrap">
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
                <HStack mt="4" gap="2" wrap="wrap">
                  <IconAction
                    label={copy.rotateLeft}
                    onClick={screen.onRotateLeft}
                  >
                    <RotateCcw size={18} aria-hidden="true" />
                  </IconAction>
                  <IconAction
                    label={copy.rotateRight}
                    onClick={screen.onRotateRight}
                  >
                    <RotateCw size={18} aria-hidden="true" />
                  </IconAction>
                  <IconAction
                    label={copy.flipHorizontal}
                    onClick={screen.onFlipHorizontal}
                  >
                    <FlipHorizontal size={18} aria-hidden="true" />
                  </IconAction>
                  <IconAction
                    label={copy.flipVertical}
                    onClick={screen.onFlipVertical}
                  >
                    <FlipVertical size={18} aria-hidden="true" />
                  </IconAction>
                </HStack>
              </Tabs.Content>
              <Tabs.Content value="resize" pt="4">
                <HStack gap="3" wrap="wrap" align="end">
                  <Field.Root maxW="8rem">
                    <Field.Label color="plum.200">
                      {copy.widthLabel}
                    </Field.Label>
                    <Input
                      type="number"
                      min={1}
                      max={screen.maxResizeDimension}
                      value={screen.widthInput}
                      onChange={handleWidthChange}
                      onBlur={screen.onWidthBlur}
                      bg="plum.900"
                      color="brand.cream"
                      borderColor="plum.500"
                    />
                  </Field.Root>
                  <Field.Root maxW="8rem">
                    <Field.Label color="plum.200">
                      {copy.heightLabel}
                    </Field.Label>
                    <Input
                      type="number"
                      min={1}
                      max={screen.maxResizeDimension}
                      value={screen.heightInput}
                      onChange={handleHeightChange}
                      onBlur={screen.onHeightBlur}
                      bg="plum.900"
                      color="brand.cream"
                      borderColor="plum.500"
                    />
                  </Field.Root>
                  <Tooltip.Root openDelay={200}>
                    <Tooltip.Trigger asChild>
                      <Button
                        type="button"
                        {...(screen.lockRatio
                          ? cobaltButtonProps
                          : outlineButtonProps)}
                        aria-label={copy.lockRatio}
                        aria-pressed={screen.lockRatio}
                        onClick={screen.onToggleLock}
                        px="3"
                      >
                        {screen.lockRatio ? (
                          <Lock size={18} aria-hidden="true" />
                        ) : (
                          <LockOpen size={18} aria-hidden="true" />
                        )}
                      </Button>
                    </Tooltip.Trigger>
                    <Portal>
                      <Tooltip.Positioner>
                        <Tooltip.Content>
                          {screen.lockRatio ? copy.lockRatio : copy.unlockRatio}
                        </Tooltip.Content>
                      </Tooltip.Positioner>
                    </Portal>
                  </Tooltip.Root>
                </HStack>
                {screen.resizeLimitMessage ? (
                  <Text mt="3" color="fg.error" role="alert">
                    {screen.resizeLimitMessage}
                  </Text>
                ) : null}
              </Tabs.Content>
              <Tabs.Content value="color" pt="4">
                <ColorPanel
                  copy={copy}
                  color={screen.color}
                  canApply={screen.canApplyColor}
                  onAdjustmentChange={screen.onAdjustmentChange}
                  onFilterChange={screen.onFilterChange}
                  onResetAdjustments={screen.onResetAdjustments}
                  onApply={screen.onApplyColor}
                />
              </Tabs.Content>
            </Tabs.Root>

            <Box order={{ base: 1, lg: 2 }}>
              <HStack
                data-testid="preview-actions"
                gap="3"
                wrap="wrap"
                mb="4"
                justify="flex-end"
              >
                <Button
                  type="button"
                  {...cobaltButtonProps}
                  onClick={screen.onDownload}
                  disabled={!screen.canDownload}
                >
                  {copy.download}
                </Button>
                <IconAction label={copy.clearImage} onClick={screen.onClear}>
                  <Trash2 size={18} aria-hidden="true" />
                </IconAction>
              </HStack>

              {screen.isProcessing && !screen.resultPreviewUrl ? (
                <Skeleton
                  data-testid="preview-skeleton"
                  h="400px"
                  borderRadius="md"
                />
              ) : (
                <Box
                  data-testid="preview-preview-card"
                  bg="plum.900"
                  borderWidth="1px"
                  borderColor="plum.500"
                  borderRadius="md"
                  p="4"
                >
                  <Text
                    color="cobalt.300"
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="700"
                    letterSpacing="0.08em"
                    textTransform="uppercase"
                  >
                    {copy.preview}
                  </Text>
                  {screen.isProcessing ? (
                    <Skeleton
                      data-testid="preview-skeleton"
                      mt="3"
                      h="4px"
                      borderRadius="md"
                    />
                  ) : null}
                  <PreviewFrame
                    testId="edit-preview"
                    src={screen.resultPreviewUrl}
                    alt={copy.resultAlt}
                    filter={screen.previewFilter}
                  />
                  {screen.resultSizeLabel ? (
                    <Text mt="3" color="plum.200">
                      {screen.resultSizeLabel}
                    </Text>
                  ) : null}
                </Box>
              )}

              <Collapsible.Root mt="4">
                <Collapsible.Trigger asChild>
                  <Button type="button" {...outlineButtonProps}>
                    {copy.original}
                  </Button>
                </Collapsible.Trigger>
                <Collapsible.Content>
                  <Box
                    data-testid="current-preview-card"
                    mt="3"
                    bg="plum.900"
                    borderWidth="1px"
                    borderColor="plum.500"
                    borderRadius="md"
                    p="4"
                  >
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
                  </Box>
                </Collapsible.Content>
              </Collapsible.Root>

              {screen.canRestoreOriginal ? (
                <Button
                  type="button"
                  mt="4"
                  {...outlineButtonProps}
                  onClick={screen.onRestoreOriginal}
                >
                  {copy.restoreOriginal}
                </Button>
              ) : null}
            </Box>
          </Grid>
        ) : null}
      </Container>
    </Box>
  );
}
