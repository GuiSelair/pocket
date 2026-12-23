import type { Metadata } from 'next';

import { siteConfig } from '@/config/site';
import { CompressPdfScreen } from '@/features/pdf/compress/CompressPdfScreen';

export const metadata: Metadata = {
  title: `Comprimir PDF${siteConfig.titleSuffix}`,
  description: 'Deixe um PDF de até 20 MB mais leve para enviar e guardar.',
};

export default function CompressPdfPage() {
  return <CompressPdfScreen />;
}
