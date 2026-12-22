import type { Metadata } from 'next';

import { ConvertImageScreen } from '@/features/image/convert/ConvertImageScreen';

export const metadata: Metadata = {
  title: 'Converter imagem · Pocket',
  description:
    'Passe fotos entre JPG, PNG e WebP para usar o formato que você precisa.',
};

export default function ConvertImagePage() {
  return <ConvertImageScreen />;
}
