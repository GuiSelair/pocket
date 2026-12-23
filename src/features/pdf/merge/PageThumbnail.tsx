'use client';

import { memo } from 'react';
import { Box, Button, HStack, Skeleton, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

import { outlineButtonProps } from '@/components/ui/buttonStyles';
import type { Messages } from '@/i18n';

export type PageAction = 'before' | 'remove' | 'after';

interface PageThumbnailProps {
  id: string;
  fileName: string;
  sourcePage: number;
  position: number;
  total: number;
  thumbnail: string | null | undefined;
  disabled: boolean;
  copy: Messages['home']['mergePdf'];
  onAction: (action: PageAction, id: string) => void;
}

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
}

interface ActionButtonProps {
  id: string;
  action: PageAction;
  label: string;
  unavailable: boolean;
  onAction: (action: PageAction, id: string) => void;
}

const ACTION_ICONS = {
  before: ChevronLeft,
  remove: Trash2,
  after: ChevronRight,
};

function ActionButton({
  id,
  action,
  label,
  unavailable,
  onAction,
}: ActionButtonProps) {
  const Icon = ACTION_ICONS[action];

  function handleClick() {
    if (unavailable) return;
    onAction(action, id);
  }

  return (
    <Button
      type="button"
      {...outlineButtonProps}
      flex="1"
      minW="0"
      h="11"
      px="0"
      aria-label={label}
      aria-disabled={unavailable || undefined}
      opacity={unavailable ? 0.4 : 1}
      data-action={action}
      onClick={handleClick}
    >
      <Icon size={18} aria-hidden="true" />
    </Button>
  );
}

export const PageThumbnail = memo(function PageThumbnail({
  id,
  fileName,
  sourcePage,
  position,
  total,
  thumbnail,
  disabled,
  copy,
  onAction,
}: PageThumbnailProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });
  const values = { position, total, name: fileName, page: sourcePage };

  return (
    <Box
      as="li"
      ref={setNodeRef}
      data-page-id={id}
      bg="plum.900"
      borderWidth="1px"
      borderColor={isDragging ? 'cobalt.400' : 'plum.500'}
      borderRadius="md"
      p="2"
      position="relative"
      zIndex={isDragging ? 1 : undefined}
      boxShadow={isDragging ? 'xl' : undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <Box
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={fill(copy.pageLabel, values)}
        cursor={disabled ? 'default' : isDragging ? 'grabbing' : 'grab'}
        borderRadius="sm"
        userSelect="none"
        touchAction="manipulation"
        css={{ WebkitTouchCallout: 'none' }}
      >
        <Box h="44" display="flex" alignItems="center" justifyContent="center">
          {thumbnail === undefined ? (
            <Skeleton h="100%" w="75%" />
          ) : thumbnail === null ? (
            <Text color="plum.200" fontSize="3xl" fontWeight="700">
              {sourcePage}
            </Text>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
              alt=""
              draggable={false}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                background: 'white',
              }}
            />
          )}
        </Box>
        <Text mt="2" color="brand.cream" fontWeight="700" textAlign="center">
          {position}
        </Text>
        <Text color="plum.200" fontSize="xs" textAlign="center" truncate>
          {fill(copy.pageSource, values)}
        </Text>
      </Box>
      <HStack mt="2" gap="1">
        <ActionButton
          id={id}
          action="before"
          label={fill(copy.moveBefore, values)}
          unavailable={disabled || position === 1}
          onAction={onAction}
        />
        <ActionButton
          id={id}
          action="remove"
          label={fill(copy.remove, values)}
          unavailable={disabled}
          onAction={onAction}
        />
        <ActionButton
          id={id}
          action="after"
          label={fill(copy.moveAfter, values)}
          unavailable={disabled || position === total}
          onAction={onAction}
        />
      </HStack>
    </Box>
  );
});
