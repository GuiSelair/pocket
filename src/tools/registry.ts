export const catalogCategories = [
  'image',
  'pdf',
  'audio',
  'data',
  'video',
  'archive',
] as const;

export type CatalogCategory = (typeof catalogCategories)[number];

export type CatalogEngine = 'wasm' | 'worker';

export type CatalogStatus = 'soon';

export const catalogTools = [
  {
    id: 'image-optimizer',
    category: 'image',
    engine: 'wasm',
    status: 'soon',
  },
  {
    id: 'pdf-merge-split',
    category: 'pdf',
    engine: 'worker',
    status: 'soon',
  },
  {
    id: 'audio-converter',
    category: 'audio',
    engine: 'wasm',
    status: 'soon',
  },
  {
    id: 'file-processor',
    category: 'data',
    engine: 'worker',
    status: 'soon',
  },
  {
    id: 'gif-frames',
    category: 'video',
    engine: 'wasm',
    status: 'soon',
  },
  {
    id: 'local-archiver',
    category: 'archive',
    engine: 'worker',
    status: 'soon',
  },
] as const;

export type CatalogTool = (typeof catalogTools)[number];

export type CatalogToolId = CatalogTool['id'];
