'use client';

import { HomeScreen } from '@/components/home/HomeScreen';
import { useHomePage } from '@/components/home/useHomePage';

export default function HomePage() {
  const home = useHomePage();

  return <HomeScreen home={home} />;
}
