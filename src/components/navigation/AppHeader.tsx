'use client';

import {
  Box,
  Button,
  Grid,
  HStack,
  IconButton,
  Link,
  Stack,
} from '@chakra-ui/react';
import { Menu, X } from 'lucide-react';

import { openAppHref, type NavItem } from '@/config/navigation';
import { creamButtonProps } from '@/components/ui/buttonStyles';

import { BrandLogo } from './BrandLogo';
import { useAppHeader } from './useAppHeader';

interface NavLinkProps {
  item: NavItem;
  onNavigate?: () => void;
  comfortable?: boolean;
}

function NavLink({ item, onNavigate, comfortable }: NavLinkProps) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      color="brand.cream"
      fontFamily="mono"
      fontSize="sm"
      fontWeight="500"
      letterSpacing="0.12em"
      textTransform="uppercase"
      textDecoration="none"
      minH={comfortable ? '11' : undefined}
      display={comfortable ? 'flex' : undefined}
      alignItems={comfortable ? 'center' : undefined}
      _hover={{ textDecoration: 'none', opacity: 0.75 }}
    >
      {item.label}
    </Link>
  );
}

function OpenAppLink() {
  return (
    <Button asChild {...creamButtonProps} h="10" px="4">
      <a href={openAppHref}>Abrir app</a>
    </Button>
  );
}

export function AppHeader() {
  const { isMenuOpen, toggleMenu, closeMenu, navItems } = useAppHeader();
  const menuLabel = isMenuOpen ? 'Fechar menu' : 'Abrir menu';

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
        <Grid
          templateColumns={{ base: '1fr auto', lg: '1fr auto 1fr' }}
          alignItems="center"
          minH="16"
          gap="4"
        >
          <BrandLogo />
          <HStack
            as="nav"
            aria-label="Principal"
            hideBelow="lg"
            gap="8"
            justifySelf="center"
          >
            {navItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </HStack>
          <HStack justifySelf="end" gap="2">
            <Box hideBelow="sm">
              <OpenAppLink />
            </Box>
            <IconButton
              aria-label={menuLabel}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
              onClick={toggleMenu}
              hideFrom="lg"
              variant="ghost"
              color="brand.cream"
              borderRadius="sm"
              _hover={{ bg: 'whiteAlpha.200' }}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </IconButton>
          </HStack>
        </Grid>
        {isMenuOpen ? (
          <Stack
            id="mobile-nav"
            as="nav"
            aria-label="Principal"
            hideFrom="lg"
            gap="4"
            pb="4"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                onNavigate={closeMenu}
                comfortable
              />
            ))}
            <Box hideFrom="sm">
              <OpenAppLink />
            </Box>
          </Stack>
        ) : null}
      </Box>
    </Box>
  );
}
