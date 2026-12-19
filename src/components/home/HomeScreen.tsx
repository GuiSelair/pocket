import { HomeHero } from './HomeHero';
import { HomeWorkspace } from './HomeWorkspace';
import type { HomePageModel } from './useHomePage';

interface HomeScreenProps {
  home: HomePageModel;
}

export function HomeScreen({ home }: HomeScreenProps) {
  return (
    <>
      <HomeHero />
      <HomeWorkspace home={home} />
    </>
  );
}
