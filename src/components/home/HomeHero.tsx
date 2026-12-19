import {
  Box,
  Button,
  Container,
  Grid,
  Heading,
  HStack,
  Text,
} from '@chakra-ui/react';

import { HeroStars } from '@/components/brand/HeroStars';
import { IsometricCompact } from '@/components/brand/IsometricCompact';
import { creamButtonProps } from '@/components/ui/buttonStyles';
import type { Messages } from '@/i18n';

import './heroMotion.css';

interface HomeHeroProps {
  copy: Messages['home']['hero'];
}

export function HomeHero({ copy }: HomeHeroProps) {
  return (
    <Box
      as="section"
      aria-labelledby="home-title"
      data-home-hero=""
      position="relative"
      overflow="hidden"
      minH="100svh"
      display="flex"
      alignItems="center"
      bg="brand.pink"
      backgroundImage="none"
      py={{ base: '8', md: '10' }}
    >
      <HeroStars />
      <Container maxW="7xl" position="relative" zIndex="2">
        <Grid
          templateColumns={{
            base: '1fr',
            lg: 'minmax(0, 1.05fr) minmax(0, 0.95fr)',
          }}
          alignItems="center"
          gap={{ base: '8', lg: '6' }}
        >
          <Box minW="0">
            <Heading
              as="h1"
              id="home-title"
              color="brand.cream"
              fontFamily="brand"
              fontWeight="700"
              fontSize="clamp(3.6rem, 12vw, 9.25rem)"
              lineHeight="0.82"
              letterSpacing="-0.04em"
              textTransform="uppercase"
            >
              {copy.title}
            </Heading>
            <Text
              mt={{ base: '5', md: '6' }}
              maxW="36rem"
              color="brand.cream"
              fontWeight="800"
              fontSize={{ base: 'md', md: 'lg', lg: 'xl' }}
              letterSpacing="-0.03em"
              textTransform="uppercase"
              lineHeight="1.15"
            >
              {copy.subtitle}
            </Text>
            <Text
              mt="3"
              maxW="34rem"
              color="brand.cream"
              fontWeight="500"
              fontSize={{ base: 'md', md: 'lg' }}
              lineHeight="1.4"
            >
              {copy.description}
            </Text>
            <HStack mt={{ base: '6', md: '8' }} gap="3" wrap="wrap">
              <Button asChild {...creamButtonProps} h="12" px="5">
                <a href="#tools">{copy.viewTools}</a>
              </Button>
              <Box
                as="p"
                display="inline-flex"
                alignItems="center"
                h="12"
                px="5"
                bg="brand.cobalt"
                color="brand.cream"
                borderRadius="sm"
                fontFamily="mono"
                fontWeight="700"
                fontSize="sm"
                letterSpacing="0.08em"
                textTransform="uppercase"
              >
                {copy.localBadge}
              </Box>
            </HStack>
          </Box>
          <Box
            w="100%"
            maxW={{ base: '18rem', md: '24rem', lg: '28rem' }}
            mx={{ base: 'auto', lg: '0' }}
            justifySelf={{ lg: 'end' }}
            aria-hidden="true"
          >
            <IsometricCompact />
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}
