'use client';

import { Box, Button, Heading, HStack, Text } from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';

const PREVIEW_FRAME_HEIGHT = '260px';

interface ImageContinuityCopy {
  title: string;
  continueCurrent: string;
  restoreOriginal: string;
  chooseAnother: string;
  previewAlt: string;
}

interface ImageContinuityProps {
  copy: ImageContinuityCopy;
  previewUrl: string | null;
  fileName: string;
  onContinue: () => void;
  onRestoreOriginal: () => void;
  onChooseAnother: () => void;
}

export function ImageContinuity({
  copy,
  previewUrl,
  fileName,
  onContinue,
  onRestoreOriginal,
  onChooseAnother,
}: ImageContinuityProps) {
  return (
    <Box mt="8">
      <Heading as="h2" color="brand.cream" fontSize="xl" fontWeight="700">
        {copy.title}
      </Heading>
      <Text mt="2" color="plum.200">
        {fileName}
      </Text>
      <Box
        data-testid="continuity-preview-frame"
        mt="4"
        h={PREVIEW_FRAME_HEIGHT}
        w="100%"
        overflow="hidden"
        display="flex"
        alignItems="center"
        justifyContent="center"
        bg="plum.900"
        borderWidth="1px"
        borderColor="plum.500"
        borderRadius="md"
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={copy.previewAlt}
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
      <HStack mt="6" gap="3" wrap="wrap">
        <Button type="button" {...cobaltButtonProps} onClick={onContinue}>
          {copy.continueCurrent}
        </Button>
        <Button
          type="button"
          {...outlineButtonProps}
          onClick={onRestoreOriginal}
        >
          {copy.restoreOriginal}
        </Button>
        <Button type="button" {...outlineButtonProps} onClick={onChooseAnother}>
          {copy.chooseAnother}
        </Button>
      </HStack>
    </Box>
  );
}
