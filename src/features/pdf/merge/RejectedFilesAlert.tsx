import { Alert, Box, Text } from '@chakra-ui/react';

import type { Messages } from '@/i18n';

import type { RejectedPdf } from '../lib/selectPdfFiles';

interface RejectedFilesAlertProps {
  rejected: RejectedPdf[];
  copy: Messages['home']['mergePdf'];
}

export function RejectedFilesAlert({
  rejected,
  copy,
}: RejectedFilesAlertProps) {
  const reasons = [...new Set(rejected.map((file) => file.reason))];
  const title =
    rejected.length === 1
      ? copy.rejectedTitle.one
      : copy.rejectedTitle.many.replace('{count}', String(rejected.length));

  return (
    <Alert.Root mt="4" status="warning" role="alert">
      <Alert.Indicator />
      <Alert.Content minW="0">
        <Alert.Title>{title}</Alert.Title>
        <Alert.Description>
          {reasons.map((reason) => (
            <Box key={reason} mt="2">
              <Text fontWeight="700">{copy.rejected[reason]}</Text>
              <Box as="ul" listStyleType="none">
                {rejected
                  .filter((file) => file.reason === reason)
                  .map((file, order) => (
                    // Two files can share a name, and this list never reorders.
                    <Text
                      as="li"
                      key={`${order}:${file.name}`}
                      title={file.name}
                      truncate
                    >
                      {file.name}
                    </Text>
                  ))}
              </Box>
            </Box>
          ))}
        </Alert.Description>
      </Alert.Content>
    </Alert.Root>
  );
}
