'use client';

import type { Route } from 'next';
import NextLink from 'next/link';
import { HStack, Link } from '@chakra-ui/react';

import { getMessages } from '@/i18n';
import { catalogTools, getRelatedImageTools } from '@/tools/registry';

interface ImageToolShortcutsProps {
  currentToolId: string;
  disabled?: boolean;
  onContinue: (href: string) => void;
}

export function ImageToolShortcuts({
  currentToolId,
  disabled = false,
  onContinue,
}: ImageToolShortcutsProps) {
  const copy = getMessages();
  const relatedTools = getRelatedImageTools(catalogTools, currentToolId);

  if (relatedTools.length === 0) return null;

  function handleContinue(event: { preventDefault: () => void }, href: string) {
    event.preventDefault();
    if (disabled) return;
    onContinue(href);
  }

  return (
    <HStack data-testid="image-tool-shortcuts" mt="4" gap="3" wrap="wrap">
      {relatedTools.map((tool) => {
        const label = copy.home.continuity.continueIn.replace(
          '{tool}',
          copy.home.catalog.tools[tool.id].title,
        );

        return (
          <Link
            key={tool.id}
            asChild
            color="cobalt.300"
            fontWeight="700"
            textDecoration="underline"
            aria-disabled={disabled}
          >
            <NextLink
              href={tool.href as Route}
              onClick={(event) => handleContinue(event, tool.href)}
            >
              {label}
            </NextLink>
          </Link>
        );
      })}
    </HStack>
  );
}
