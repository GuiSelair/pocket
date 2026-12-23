const SUFFIX_ALPHABET = '0123456789abcdef';

const EXTENSION_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function randomSuffix(length = 6) {
  let suffix = '';
  for (let index = 0; index < length; index += 1) {
    const position = Math.floor(Math.random() * SUFFIX_ALPHABET.length);
    suffix += SUFFIX_ALPHABET[position];
  }
  return suffix;
}

function baseName(fileName: string) {
  return fileName.replace(/\.[^.]+$/, '') || 'imagem';
}

export function buildStoredImageName(fileName: string, type: string) {
  const extension = EXTENSION_BY_TYPE[type] ?? 'jpg';
  return `${baseName(fileName)}.${extension}`;
}

export function buildCompressedDownloadName(fileName: string, type: string) {
  const extension = EXTENSION_BY_TYPE[type] ?? 'jpg';
  return `${baseName(fileName)}-compress-${randomSuffix()}.${extension}`;
}

export function buildConvertedDownloadName(fileName: string, type: string) {
  const extension = EXTENSION_BY_TYPE[type] ?? 'jpg';
  return `${baseName(fileName)}-convert-${randomSuffix()}.${extension}`;
}

export function buildEditedDownloadName(fileName: string, type: string) {
  const extension = EXTENSION_BY_TYPE[type] ?? 'jpg';
  return `${baseName(fileName)}-edit-${randomSuffix()}.${extension}`;
}

export function buildMergedDownloadName(fileName: string) {
  return `${baseName(fileName)}-merge-${randomSuffix()}.pdf`;
}

export function buildCompressedPdfDownloadName(fileName: string) {
  const name = fileName.replace(/\.[^.]+$/, '') || 'documento';
  return `${name}-compress-${randomSuffix()}.pdf`;
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
