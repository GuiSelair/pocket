import NextLink from 'next/link';
import { Link } from '@chakra-ui/react';

export function BrandLogo() {
  return (
    <Link
      asChild
      width="fit-content"
      justifySelf="start"
      color="brand.cream"
      fontFamily="brand"
      fontSize={{ base: 'xl', md: '2xl' }}
      fontWeight="700"
      lineHeight="1"
      letterSpacing="0.04em"
      textTransform="uppercase"
      textDecoration="none"
      _hover={{ textDecoration: 'none', opacity: 0.85 }}
    >
      <NextLink href="/">Pocketbox</NextLink>
    </Link>
  );
}
