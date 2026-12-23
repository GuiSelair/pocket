import type { Metadata } from 'next';

import { siteConfig } from '@/config/site';
import { MergePdfScreen } from '@/features/pdf/merge/MergePdfScreen';

export const metadata: Metadata = {
  title: `Juntar PDF${siteConfig.titleSuffix}`,
  description:
    'Una até 3 PDFs, escolha a ordem das páginas e exclua o que não precisa.',
};

export default function MergePdfPage() {
  return <MergePdfScreen />;
}
