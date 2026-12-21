import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  Heading,
  HStack,
  Text,
} from '@chakra-ui/react';
import NextLink from 'next/link';

import { plumSurfaceCss } from '@/theme/surfaces';
import {
  catalogCategories,
  type CatalogCategory,
  type CatalogTool,
} from '@/tools/registry';

import type { HomeScreenModel } from './useHomeScreen';

interface FilterChipProps {
  label: string;
  active: boolean;
  category: CatalogCategory | 'all';
  onCategoryChange: (category: CatalogCategory | 'all') => void;
}

function FilterChip({
  label,
  active,
  category,
  onCategoryChange,
}: FilterChipProps) {
  function handleSelect() {
    onCategoryChange(category);
  }

  return (
    <Button
      type="button"
      aria-pressed={active}
      onClick={handleSelect}
      h="10"
      px="3"
      bg={active ? 'brand.cobalt' : 'transparent'}
      color="brand.cream"
      borderWidth="1px"
      borderColor={active ? 'cobalt.400' : 'plum.500'}
      borderRadius="sm"
      fontFamily="mono"
      fontSize="xs"
      fontWeight="700"
      letterSpacing="0.08em"
      textTransform="uppercase"
      _hover={{
        borderColor: 'cobalt.400',
        bg: active ? 'brand.cobalt' : 'plum.800',
      }}
    >
      {label}
    </Button>
  );
}

interface ToolCardProps {
  tool: CatalogTool;
  copy: HomeScreenModel['copy']['home']['catalog'];
}

function ToolCard({ tool, copy }: ToolCardProps) {
  const text = copy.tools[tool.id];
  const tag = copy.categories[tool.category];

  return (
    <Flex
      as="article"
      direction="column"
      h="100%"
      bg="plum.900"
      borderWidth="1px"
      borderColor="plum.500"
      borderRadius="md"
      overflow="hidden"
      _hover={{ borderColor: 'cobalt.400' }}
    >
      <NextLink
        href={tool.href}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          padding: '1rem',
          textDecoration: 'none',
          color: 'inherit',
        }}
      >
        <Text
          color="cobalt.300"
          fontFamily="mono"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.08em"
          textTransform="uppercase"
        >
          {tag}
        </Text>
        <Heading
          as="h3"
          mt="3"
          color="brand.cream"
          fontSize="xl"
          fontWeight="700"
          lineHeight="1.2"
        >
          {text.title}
        </Heading>
        <Text mt="2" color="plum.200" fontSize="sm" lineHeight="1.45">
          {text.description}
        </Text>
        <Text
          mt="auto"
          pt="4"
          color="cobalt.300"
          fontFamily="mono"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.08em"
          textTransform="uppercase"
        >
          {copy.open}
        </Text>
      </NextLink>
    </Flex>
  );
}

interface HomeCatalogProps {
  home: HomeScreenModel;
}

export function HomeCatalog({ home }: HomeCatalogProps) {
  const copy = home.copy.home.catalog;
  const filters: readonly (CatalogCategory | 'all')[] = [
    'all',
    ...catalogCategories,
  ];

  return (
    <Box
      as="section"
      id="tools"
      aria-labelledby="tools-title"
      tabIndex={-1}
      css={plumSurfaceCss}
      py={{ base: '8', md: '10' }}
      scrollMarginTop="1rem"
      outline="none"
    >
      <Container maxW="7xl">
        <Text
          color="cobalt.300"
          fontFamily="mono"
          fontSize="sm"
          fontWeight="700"
          letterSpacing="0.12em"
          textTransform="uppercase"
        >
          {copy.eyebrow}
        </Text>
        <Heading
          as="h2"
          id="tools-title"
          mt="2"
          color="brand.cream"
          fontSize={{ base: '2xl', md: '4xl' }}
          fontWeight="700"
          lineHeight="1.15"
          letterSpacing="-0.03em"
        >
          {copy.title}
        </Heading>
        {home.showCategoryFilters ? (
          <HStack
            role="group"
            aria-label={copy.filtersLabel}
            gap="2"
            wrap="wrap"
            mt="6"
          >
            {filters.map((category) => (
              <FilterChip
                key={category}
                label={copy.categories[category]}
                active={home.category === category}
                category={category}
                onCategoryChange={home.onCategoryChange}
              />
            ))}
          </HStack>
        ) : null}
        {home.tools.length === 0 ? (
          <Text mt="6" color="plum.200" role="status">
            {copy.empty}
          </Text>
        ) : (
          <Grid
            mt="6"
            templateColumns={{
              base: '1fr',
              md: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            }}
            gap="4"
          >
            {home.tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} copy={copy} />
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
}
