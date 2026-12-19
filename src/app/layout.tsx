import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Pixelify_Sans,
} from 'next/font/google';

import { AppFrame } from '@/components/layout/AppFrame';
import { siteConfig } from '@/config/site';
import { defaultLocale } from '@/i18n';

const brandFont = Pixelify_Sans({
  variable: '--font-brand',
  weight: '700',
  subsets: ['latin'],
});

const sansFont = Bricolage_Grotesque({
  variable: '--font-sans',
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

const monoFont = JetBrains_Mono({
  variable: '--font-mono',
  weight: ['400', '500', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const fontVariables = [
    brandFont.variable,
    sansFont.variable,
    monoFont.variable,
  ].join(' ');

  return (
    <html
      lang={defaultLocale}
      className={`dark ${fontVariables}`}
      style={{ colorScheme: 'dark' }}
      suppressHydrationWarning
    >
      <body>
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
