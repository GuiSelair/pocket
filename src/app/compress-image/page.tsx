import type { Metadata } from 'next';

import { CompressImageScreen } from '@/features/image/compress/CompressImageScreen';

export const metadata: Metadata = {
  title: 'Comprimir imagem · Pocket',
  description:
    'Deixe fotos JPG, PNG e WebP mais leves para enviar e guardar, no mesmo formato.',
};

export default function CompressImagePage() {
  return <CompressImageScreen />;
}
