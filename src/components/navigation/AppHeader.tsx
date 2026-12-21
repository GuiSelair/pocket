'use client';

import { useState } from 'react';
import type { Route } from 'next';
import NextLink from 'next/link';
import { Box, Button, Flex, Link, Stack } from '@chakra-ui/react';
import { usePathname } from 'next/navigation';

import { outlineButtonProps } from '@/components/ui/buttonStyles';
import { getMessages } from '@/i18n';
import { catalogTools, getHeaderCatalogTools } from '@/tools/registry';

import { BrandLogo } from './BrandLogo';

interface NavItem {
  href: Route;
  label: string;
}

function HeaderLink({
  item,
  currentPath,
  onNavigate,
}: {
  item: NavItem;
  currentPath: string;
  onNavigate?: () => void;
}) {
  const isCurrent = currentPath === item.href;

  return (
    <Link
      asChild
      color="brand.cream"
      fontFamily="mono"
      fontSize="xs"
      fontWeight="700"
      letterSpacing="0.08em"
      textTransform="uppercase"
      textDecoration="none"
      px="2"
      py="2"
      borderBottomWidth="2px"
      borderColor={isCurrent ? 'brand.cream' : 'transparent'}
      aria-current={isCurrent ? 'page' : undefined}
      _hover={{ textDecoration: 'none', color: 'cobalt.300' }}
    >
      <NextLink href={item.href} onClick={onNavigate}>
        {item.label}
      </NextLink>
    </Link>
  );
}

export function AppHeader() {
  const copy = getMessages();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const tools = getHeaderCatalogTools(catalogTools, pathname ?? '');
  const items: NavItem[] = [
    { href: '/' as Route, label: copy.header.home },
    ...tools.map((tool) => ({
      href: tool.href,
      label: copy.home.catalog.tools[tool.id].title,
    })),
  ];

  function toggleMenu() {
    setMenuOpen((open) => !open);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <Box
      as="header"
      position="sticky"
      top="0"
      zIndex="sticky"
      bg="var(--header-bg)"
      color="brand.cream"
    >
      <Box maxW="7xl" mx="auto" px={{ base: '4', md: '6' }}>
        <Flex minH="16" align="center" justify="space-between" gap="4">
          <BrandLogo />
          <Flex
            as="nav"
            aria-label={copy.header.navLabel}
            display={{ base: 'none', md: 'flex' }}
            align="center"
            gap="2"
          >
            {items.map((item) => (
              <HeaderLink key={item.href} item={item} currentPath={pathname} />
            ))}
          </Flex>
          <Button
            type="button"
            {...outlineButtonProps}
            display={{ base: 'inline-flex', md: 'none' }}
            aria-expanded={menuOpen}
            aria-controls="mobile-tool-nav"
            onClick={toggleMenu}
          >
            {menuOpen ? copy.header.closeMenu : copy.header.openMenu}
          </Button>
        </Flex>
        {menuOpen ? (
          <Stack
            as="nav"
            id="mobile-tool-nav"
            aria-label={copy.header.mobileNavLabel}
            display={{ base: 'flex', md: 'none' }}
            pb="4"
            gap="1"
          >
            {items.map((item) => (
              <HeaderLink
                key={item.href}
                item={item}
                currentPath={pathname}
                onNavigate={closeMenu}
              />
            ))}
          </Stack>
        ) : null}
      </Box>
    </Box>
  );
}
