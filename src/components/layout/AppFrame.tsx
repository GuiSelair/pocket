'use client';

import type { ReactNode } from 'react';
import { Flex, SkipNavContent, SkipNavLink } from '@chakra-ui/react';
import { usePathname } from 'next/navigation';

import { HomeFooter } from '@/components/home/HomeFooter';
import { AppFooter } from '@/components/navigation/AppFooter';
import { AppHeader } from '@/components/navigation/AppHeader';
import { AppProviders } from '@/components/providers/AppProviders';
import { getMessages } from '@/i18n';

import { surfaceFromPath, type AppSurface } from './surfaceFromPath';

interface AppFrameProps {
  children: ReactNode;
  surface?: AppSurface;
}

interface AppFrameSurfaceProps {
  children: ReactNode;
  surface: AppSurface;
}

function AppFrameSurface({ children, surface }: AppFrameSurfaceProps) {
  const isHome = surface === 'home';
  const copy = getMessages();

  return (
    <>
      <SkipNavLink>{copy.skipToContent}</SkipNavLink>
      <Flex direction="column" minH="100dvh">
        {isHome ? null : <AppHeader />}
        <SkipNavContent
          as="main"
          flex="1"
          display="flex"
          flexDirection="column"
          outline="none"
        >
          {children}
        </SkipNavContent>
        {isHome ? <HomeFooter /> : <AppFooter />}
      </Flex>
    </>
  );
}

function AppFrameFromPath({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AppFrameSurface surface={surfaceFromPath(pathname)}>
      {children}
    </AppFrameSurface>
  );
}

export function AppFrame({ children, surface }: AppFrameProps) {
  return (
    <AppProviders>
      {surface ? (
        <AppFrameSurface surface={surface}>{children}</AppFrameSurface>
      ) : (
        <AppFrameFromPath>{children}</AppFrameFromPath>
      )}
    </AppProviders>
  );
}
