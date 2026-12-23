export interface PageRef {
  id: string;
  sourceId: string;
  pageIndex: number;
}

export function createPageRefs(sourceId: string, pageCount: number): PageRef[] {
  return Array.from({ length: pageCount }, (_, pageIndex) => ({
    id: `${sourceId}:${pageIndex}`,
    sourceId,
    pageIndex,
  }));
}

export function movePage(
  pages: readonly PageRef[],
  fromId: string,
  toId: string,
): PageRef[] {
  const next = [...pages];
  const from = next.findIndex((page) => page.id === fromId);
  const to = next.findIndex((page) => page.id === toId);
  if (from < 0 || to < 0 || from === to) return next;

  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function removePage(pages: readonly PageRef[], id: string): PageRef[] {
  return pages.filter((page) => page.id !== id);
}
