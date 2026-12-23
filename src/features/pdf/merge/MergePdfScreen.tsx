'use client';

import { useCallback, useMemo, useRef } from 'react';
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

import { PageGrid } from './PageGrid';
import { RejectedFilesAlert } from './RejectedFilesAlert';
import { useMergePdfScreen } from './useMergePdfScreen';

export function MergePdfScreen() {
  const screen = useMergePdfScreen();
  const { copy, onRemovePage, pages, sources } = screen;
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const isBusy = screen.isReading || screen.isMerging;
  const fileNames = useMemo(
    () => Object.fromEntries(sources.map((source) => [source.id, source.name])),
    [sources],
  );

  function handleChooseFiles() {
    inputRef.current?.click();
  }

  const handleRemovePage = useCallback(
    (id: string) => {
      if (pages.length === 1) chooseRef.current?.focus();
      onRemovePage(id);
    },
    [onRemovePage, pages.length],
  );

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
            ref={inputRef}
            type="file"
            multiple
            accept="application/pdf,.pdf"
            aria-label={copy.chooseFiles}
            tabIndex={-1}
            disabled={isBusy}
            onChange={screen.onFilesChange}
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              overflow: 'hidden',
              clip: 'rect(0 0 0 0)',
            }}
          />
          <Button
            ref={chooseRef}
            type="button"
            {...cobaltButtonProps}
            h="11"
            px="4"
            disabled={isBusy}
            onClick={handleChooseFiles}
          >
            {copy.chooseFiles}
          </Button>
          {sources.length > 0 || screen.rejected.length > 0 || isBusy ? (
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

        <Text mt="3" color="plum.200" role="status">
          {screen.isReading ? copy.reading : ''}
        </Text>

        {screen.rejected.length > 0 ? (
          <RejectedFilesAlert rejected={screen.rejected} copy={copy} />
        ) : null}

        {sources.length > 0 ? (
          <>
            <Box
              as="ul"
              aria-label={copy.filesLabel}
              mt="4"
              listStyleType="none"
              color="brand.cream"
              overflowWrap="anywhere"
            >
              {sources.map((source) => (
                <li key={source.id}>
                  {copy.fileSummary
                    .replace('{count}', String(source.pageCount))
                    .replace('{name}', () => source.name)}
                </li>
              ))}
            </Box>

            <Heading as="h2" mt="8" color="brand.cream" fontSize="xl">
              {copy.pagesLabel}
            </Heading>
            <Text mt="1" mb="4" color="plum.200">
              {copy.pagesHint}
            </Text>
            <PageGrid
              pages={pages}
              fileNames={fileNames}
              thumbnails={screen.thumbnails}
              disabled={screen.isMerging}
              copy={copy}
              onMovePage={screen.onMovePage}
              onRemovePage={handleRemovePage}
            />

            {screen.hasMergeError ? (
              <Alert.Root mt="4" status="error" role="alert">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>{copy.mergeError}</Alert.Title>
                </Alert.Content>
              </Alert.Root>
            ) : null}

            {sources.length < 2 ? (
              <Text mt="6" color="plum.200">
                {copy.needTwoFiles}
              </Text>
            ) : null}
            <Button
              type="button"
              {...cobaltButtonProps}
              mt="4"
              h="11"
              px="6"
              disabled={!screen.canMerge}
              onClick={screen.onMerge}
            >
              {screen.isMerging ? copy.merging : copy.merge}
            </Button>
          </>
        ) : null}
      </Container>
    </Box>
  );
}
