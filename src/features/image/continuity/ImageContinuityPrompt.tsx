'use client';

import { Box, Button, Heading, HStack, Text } from '@chakra-ui/react';

import {
  cobaltButtonProps,
  outlineButtonProps,
} from '@/components/ui/buttonStyles';
import { getMessages } from '@/i18n';

interface ImageContinuityPromptProps {
  previewUrl: string | null;
  fileName: string;
  onContinueCurrent: () => void;
  onUseOriginal: () => void;
  onChooseAnother: () => void;
}

export function ImageContinuityPrompt({
  previewUrl,
  fileName,
  onContinueCurrent,
  onUseOriginal,
  onChooseAnother,
}: ImageContinuityPromptProps) {
  const copy = getMessages().home.continuity;

  return (
    <Box
      data-testid="image-continuity-prompt"
      mt="8"
      bg="plum.900"
      borderWidth="1px"
      borderColor="plum.500"
      borderRadius="md"
      p="4"
    >
      <Heading as="h2" color="brand.cream" fontSize="xl" fontWeight="700">
        {copy.title}
      </Heading>
      <Text mt="3" color="brand.cream">
        {copy.fileNameLabel.replace('{name}', '')}
        <Text as="strong" fontWeight="bold">
          {fileName}
        </Text>
      </Text>
      <Box
        mt="4"
        h="260px"
        display="flex"
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={copy.previewAlt}
            style={{
              display: 'block',
              maxWidth: '100%',
              maxHeight: '260px',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
            }}
          />
        ) : null}
      </Box>
      <HStack mt="4" gap="3" wrap="wrap">
        <Button
          type="button"
          {...cobaltButtonProps}
          onClick={onContinueCurrent}
        >
          {copy.continueCurrent}
        </Button>
        <Button type="button" {...outlineButtonProps} onClick={onUseOriginal}>
          {copy.useOriginal}
        </Button>
        <Button type="button" {...outlineButtonProps} onClick={onChooseAnother}>
          {copy.chooseAnother}
        </Button>
      </HStack>
    </Box>
  );
}
