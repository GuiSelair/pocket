export type AppSurface = 'home' | 'internal';

export function surfaceFromPath(pathname: string): AppSurface {
  return pathname === '/' ? 'home' : 'internal';
}
