export interface NavItem {
  href: string;
  label: string;
}

export const navItems: readonly NavItem[] = [
  { href: '#ferramentas', label: 'Ferramentas' },
  { href: '#wasm', label: 'WASM' },
  { href: '#workers', label: 'Workers' },
  { href: '#sobre', label: 'Sobre' },
];

export const openAppHref = '#ferramentas';
