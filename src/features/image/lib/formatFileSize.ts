export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    const kilobytes = bytes / 1024;
    const rounded =
      kilobytes >= 10 ? Math.round(kilobytes) : Number(kilobytes.toFixed(1));
    return `${String(rounded).replace('.', ',')} KB`;
  }

  const megabytes = bytes / (1024 * 1024);
  const rounded =
    megabytes >= 10 ? Math.round(megabytes) : Number(megabytes.toFixed(1));
  return `${String(rounded).replace('.', ',')} MB`;
}

export function reductionPercent(original: number, result: number): number {
  if (original <= 0) return 0;
  return Math.round(((original - result) / original) * 100);
}
