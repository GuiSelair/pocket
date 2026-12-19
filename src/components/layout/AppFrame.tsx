import type { ReactNode } from 'react';
import { Flex, SkipNavContent, SkipNavLink } from '@chakra-ui/react';

import { AppFooter } from '@/components/navigation/AppFooter';
import { AppHeader } from '@/components/navigation/AppHeader';
import { AppProviders } from '@/components/providers/AppProviders';

interface AppFrameProps {
  children: ReactNode;
}

export function AppFrame({ children }: AppFrameProps) {
  return (
    <AppProviders>
      <SkipNavLink>Pular para o conteúdo</SkipNavLink>
      <Flex direction="column" minH="100dvh">
        <AppHeader />
        <SkipNavContent
          as="main"
          flex="1"
          display="flex"
          flexDirection="column"
          outline="none"
        >
          {children}
        </SkipNavContent>
        <AppFooter />
      </Flex>
    </AppProviders>
  );
}
