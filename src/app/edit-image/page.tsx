import type { Metadata } from 'next';

import { siteConfig } from '@/config/site';
import { EditImageScreen } from '@/features/image/edit/EditImageScreen';

export const metadata: Metadata = {
  title: `Editar imagem${siteConfig.titleSuffix}`,
  description:
    'Corte, gire e redimensione fotos JPG, PNG e WebP do jeito que você precisa.',
};

export default function EditImagePage() {
  return <EditImageScreen />;
}
