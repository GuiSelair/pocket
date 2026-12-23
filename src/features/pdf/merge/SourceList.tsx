import { Box, HStack, Text } from '@chakra-ui/react';
import { FileText } from 'lucide-react';

import type { Messages } from '@/i18n';

import type { PdfSource } from './useMergePdfScreen';

interface SourceListProps {
  sources: PdfSource[];
  copy: Messages['home']['mergePdf'];
}

export function SourceList({ sources, copy }: SourceListProps) {
  return (
    <Box
      as="ul"
      aria-label={copy.filesLabel}
      mt="4"
      listStyleType="none"
      bg="plum.900"
      borderWidth="1px"
      borderColor="plum.500"
      borderRadius="md"
      color="brand.cream"
      fontSize="sm"
    >
      {sources.map((source) => (
        <HStack
          as="li"
          key={source.id}
          gap="2"
          px="3"
          py="2"
          borderColor="plum.500"
          _notFirst={{ borderTopWidth: '1px' }}
        >
          <FileText size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          <Text flex="1" minW="0" title={source.name} truncate>
            {source.name}
          </Text>
          <Text color="plum.200" whiteSpace="nowrap">
            {copy.filePages.replace('{count}', String(source.pageCount))}
          </Text>
        </HStack>
      ))}
    </Box>
  );
}
