'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Grid, VisuallyHidden } from '@chakra-ui/react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';

import type { Messages } from '@/i18n';

import type { PageRef } from '../lib/pageOrder';
import { PageThumbnail, type PageAction } from './PageThumbnail';
import type { PdfThumbnails } from './usePdfThumbnails';

interface PageGridProps {
  pages: PageRef[];
  fileNames: Readonly<Record<string, string>>;
  thumbnails: PdfThumbnails;
  disabled: boolean;
  copy: Messages['home']['mergePdf'];
  onMovePage: (fromId: string, toId: string) => void;
  onRemovePage: (id: string) => void;
}

const MOUSE_ACTIVATION = { activationConstraint: { distance: 8 } };
// The delay lets a swipe scroll the page instead of picking a thumbnail up.
const TOUCH_ACTIVATION = {
  activationConstraint: { delay: 200, tolerance: 8 },
};
const KEYBOARD_OPTIONS = { coordinateGetter: sortableKeyboardCoordinates };

export function PageGrid({
  pages,
  fileNames,
  thumbnails,
  disabled,
  copy,
  onMovePage,
  onRemovePage,
}: PageGridProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<{ id: string; action: PageAction } | null>(null);
  const [status, setStatus] = useState('');
  const ids = useMemo(() => pages.map((page) => page.id), [pages]);
  const sensors = useSensors(
    useSensor(MouseSensor, MOUSE_ACTIVATION),
    useSensor(TouchSensor, TOUCH_ACTIVATION),
    useSensor(KeyboardSensor, KEYBOARD_OPTIONS),
  );

  // Moving or removing a card drops focus, so it goes back to the same control.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    listRef.current
      ?.querySelector<HTMLButtonElement>(
        `[data-page-id="${target.id}"] [data-action="${target.action}"]`,
      )
      ?.focus();
  }, [pages]);

  const handleAction = useCallback(
    (action: PageAction, id: string) => {
      const index = ids.indexOf(id);
      if (action === 'remove') {
        const neighbor = ids[index + 1] ?? ids[index - 1];
        if (neighbor) pendingFocus.current = { id: neighbor, action };
        setStatus(copy.removed);
        onRemovePage(id);
        return;
      }

      const target = index + (action === 'before' ? -1 : 1);
      pendingFocus.current = { id, action };
      setStatus(
        copy.moved
          .replace('{position}', String(target + 1))
          .replace('{total}', String(ids.length)),
      );
      onMovePage(id, ids[target]);
    },
    [copy.moved, copy.removed, ids, onMovePage, onRemovePage],
  );

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      if (!over) return;
      onMovePage(String(active.id), String(over.id));
    },
    [onMovePage],
  );

  const accessibility = useMemo(() => {
    function describe(template: string, id: UniqueIdentifier) {
      return template
        .replace('{position}', String(ids.indexOf(String(id)) + 1))
        .replace('{total}', String(ids.length));
    }

    const announcements: Announcements = {
      onDragStart: ({ active }) => describe(copy.dragStart, active.id),
      onDragOver: ({ over }) =>
        over ? describe(copy.dragOver, over.id) : undefined,
      onDragEnd: ({ active, over }) =>
        describe(copy.dragEnd, over?.id ?? active.id),
      onDragCancel: () => copy.dragCancel,
    };

    return {
      announcements,
      screenReaderInstructions: { draggable: copy.dragInstructions },
    };
  }, [copy, ids]);

  return (
    <Box ref={listRef}>
      <DndContext
        id="merge-pdf-pages"
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={accessibility}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ids} strategy={rectSortingStrategy}>
          <Grid
            as="ol"
            listStyleType="none"
            templateColumns={{
              base: 'repeat(2, minmax(0, 1fr))',
              sm: 'repeat(3, minmax(0, 1fr))',
              md: 'repeat(4, minmax(0, 1fr))',
              lg: 'repeat(5, minmax(0, 1fr))',
            }}
            gap="3"
          >
            {pages.map((page, index) => (
              <PageThumbnail
                key={page.id}
                id={page.id}
                fileName={fileNames[page.sourceId] ?? ''}
                sourcePage={page.pageIndex + 1}
                position={index + 1}
                total={pages.length}
                thumbnail={thumbnails[page.id]}
                disabled={disabled}
                copy={copy}
                onAction={handleAction}
              />
            ))}
          </Grid>
        </SortableContext>
      </DndContext>
      <VisuallyHidden role="status">{status}</VisuallyHidden>
    </Box>
  );
}
