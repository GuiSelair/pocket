import { Alert, Box } from '@chakra-ui/react';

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
  return (
    <Alert.Root mt="4" status="warning" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{copy.rejectedTitle}</Alert.Title>
        <Alert.Description>
          <Box as="ul" listStyleType="none" overflowWrap="anywhere">
            {rejected.map((file, order) => (
              // Two files can share a name, and this list never reorders.
              <li key={`${order}:${file.name}`}>
                {copy.rejected[file.reason].replace('{name}', () => file.name)}
              </li>
            ))}
          </Box>
        </Alert.Description>
      </Alert.Content>
    </Alert.Root>
  );
}
