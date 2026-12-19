import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  Heading,
  HStack,
  Input,
  Text,
} from '@chakra-ui/react';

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
  const tag = `${copy.categories[tool.category]} · ${copy.engines[tool.engine]}`;

  return (
    <Flex
      as="article"
      direction="column"
      h="100%"
      bg="plum.900"
      borderWidth="1px"
      borderColor="plum.500"
      borderRadius="md"
      p="4"
      _hover={{ borderColor: 'cobalt.400' }}
    >
      <Flex justify="space-between" align="flex-start" gap="3">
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
        <Text
          px="2"
          py="0.5"
          borderWidth="1px"
          borderColor="plum.500"
          borderRadius="sm"
          color="plum.200"
          fontFamily="mono"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.08em"
          textTransform="uppercase"
          whiteSpace="nowrap"
        >
          {copy.soon}
        </Text>
      </Flex>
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
        <Flex
          role="search"
          mt="6"
          gap="3"
          direction={{ base: 'column', xl: 'row' }}
          align={{ xl: 'center' }}
        >
          <Input
            type="search"
            value={home.query}
            onChange={home.onQueryChange}
            aria-label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            autoComplete="off"
            flex="1"
            minW="0"
            h="11"
            px="4"
            bg="plum.900"
            color="brand.cream"
            borderColor="plum.500"
            borderRadius="md"
            _placeholder={{ color: 'plum.300' }}
            _hover={{ borderColor: 'cobalt.400' }}
          />
          <HStack
            role="group"
            aria-label={copy.filtersLabel}
            gap="2"
            wrap="wrap"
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
        </Flex>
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
