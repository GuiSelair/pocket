'use client';

import type { Route } from 'next';
import NextLink from 'next/link';
import { Box, Heading, HStack, Link } from '@chakra-ui/react';

import { getMessages } from '@/i18n';
import { catalogTools } from '@/tools/registry';

import { getRelatedImageTools } from './relatedImageTools';

interface ImageToolLinksProps {
  currentHref: string;
}

export function ImageToolLinks({ currentHref }: ImageToolLinksProps) {
  const copy = getMessages();
  const tools = getRelatedImageTools(currentHref, catalogTools);

  if (tools.length === 0) return null;

  return (
    <Box mt="8">
      <Heading as="h2" color="brand.cream" fontSize="lg" fontWeight="700">
        {copy.home.related.title}
      </Heading>
      <HStack mt="3" gap="3" wrap="wrap">
        {tools.map((tool) => (
          <Link
            key={tool.id}
            asChild
            color="cobalt.300"
            fontWeight="700"
            textDecoration="underline"
          >
            <NextLink href={tool.href as Route}>
              {copy.home.catalog.tools[tool.id].title}
            </NextLink>
          </Link>
        ))}
      </HStack>
    </Box>
  );
}
