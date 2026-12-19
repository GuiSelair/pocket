import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Text,
} from '@chakra-ui/react';
import { Plus } from 'lucide-react';

import { openAppHref } from '@/config/navigation';
import {
  cobaltButtonProps,
  creamButtonProps,
} from '@/components/ui/buttonStyles';

function PixelMarks() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      top="2"
      right={{ base: '2', md: '8' }}
      display={{ base: 'none', sm: 'block' }}
    >
      <Box color="brand.cream">
        <Plus size={34} strokeWidth={3} />
      </Box>
      <Box color="brand.cobalt" ml="8" mt="1">
        <Plus size={30} strokeWidth={3} />
      </Box>
    </Box>
  );
}

export function HomeHero() {
  return (
    <Box
      as="section"
      aria-labelledby="home-title"
      data-home-hero=""
      position="relative"
      pt={{ base: '8', md: '12' }}
      pb={{ base: '12', md: '16' }}
    >
      <Container maxW="7xl" position="relative">
        <PixelMarks />
        <Heading
          as="h1"
          id="home-title"
          color="brand.cream"
          fontFamily="brand"
          fontWeight="700"
          fontSize={{ base: '4.25rem', md: '6.5rem', lg: '7.75rem' }}
          lineHeight="0.85"
          letterSpacing="-0.03em"
          textTransform="uppercase"
          maxW="11ch"
        >
          Pocketbox
        </Heading>
        <Text
          mt={{ base: '5', md: '6' }}
          maxW="3xl"
          color="brand.cream"
          fontWeight="800"
          fontSize={{ base: 'lg', md: '2xl' }}
          letterSpacing="-0.03em"
          textTransform="uppercase"
          lineHeight="1.15"
        >
          Poder pesado no navegador. Zero backend.
        </Text>
        <HStack mt={{ base: '6', md: '8' }} gap="3" wrap="wrap">
          <Button asChild {...creamButtonProps} h="12" px="6">
            <a href={openAppHref}>Explorar tools</a>
          </Button>
          <Button asChild {...cobaltButtonProps} h="12" px="6">
            <a href="#wasm">100% local · WASM</a>
          </Button>
        </HStack>
      </Container>
    </Box>
  );
}
