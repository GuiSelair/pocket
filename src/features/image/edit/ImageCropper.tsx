'use client';

import { useRef, type PointerEvent } from 'react';
import { Box } from '@chakra-ui/react';

import {
  moveCrop,
  resizeCrop,
  type CropAspect,
  type CropHandle,
  type CropRect,
} from '../lib/cropGeometry';

const HANDLES: CropHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

interface ImageCropperProps {
  src: string;
  alt: string;
  crop: CropRect;
  aspect: CropAspect;
  imageWidth: number;
  imageHeight: number;
  onCropChange: (crop: CropRect) => void;
}

interface DragState {
  handle: CropHandle | 'move';
  startX: number;
  startY: number;
  crop: CropRect;
}

export function ImageCropper({
  src,
  alt,
  crop,
  aspect,
  imageWidth,
  imageHeight,
  onCropChange,
}: ImageCropperProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);

  function stageSize() {
    const rect = stageRef.current?.getBoundingClientRect();
    return {
      width: rect?.width || 1,
      height: rect?.height || 1,
    };
  }

  function handlePointerDown(
    event: PointerEvent<HTMLElement>,
    handle: CropHandle | 'move',
  ) {
    event.preventDefault();
    event.stopPropagation();
    dragRef.current = {
      handle,
      startX: event.clientX,
      startY: event.clientY,
      crop,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;

    const size = stageSize();
    const dx = (event.clientX - drag.startX) / size.width;
    const dy = (event.clientY - drag.startY) / size.height;

    if (drag.handle === 'move') {
      onCropChange(moveCrop(drag.crop, dx, dy));
      return;
    }

    onCropChange(
      resizeCrop(
        drag.crop,
        drag.handle,
        dx,
        dy,
        aspect,
        imageWidth,
        imageHeight,
      ),
    );
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  return (
    <Box
      ref={stageRef}
      data-testid="crop-stage"
      position="relative"
      w="100%"
      h="260px"
      overflow="hidden"
      display="flex"
      alignItems="center"
      justifyContent="center"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: 'none' }}
    >
      <Box position="relative" maxW="100%" maxH="100%" lineHeight="0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: '260px',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
          }}
        />
        <Box
          data-testid="crop-box"
          data-crop-x={String(crop.x)}
          data-crop-y={String(crop.y)}
          data-crop-width={String(crop.width)}
          data-crop-height={String(crop.height)}
          position="absolute"
          left={`${crop.x * 100}%`}
          top={`${crop.y * 100}%`}
          width={`${crop.width * 100}%`}
          height={`${crop.height * 100}%`}
          borderWidth="2px"
          borderColor="cobalt.300"
          cursor="move"
          onPointerDown={(event) => handlePointerDown(event, 'move')}
        >
          {HANDLES.map((handle) => (
            <Box
              key={handle}
              data-testid={`crop-handle-${handle}`}
              position="absolute"
              w="5"
              h="5"
              bg="brand.cream"
              borderWidth="1px"
              borderColor="cobalt.400"
              {...handlePosition(handle)}
              onPointerDown={(event) => handlePointerDown(event, handle)}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function handlePosition(handle: CropHandle) {
  const positions: Record<CropHandle, Record<string, string>> = {
    nw: { top: '-10px', left: '-10px' },
    n: { top: '-10px', left: 'calc(50% - 10px)' },
    ne: { top: '-10px', right: '-10px' },
    e: { top: 'calc(50% - 10px)', right: '-10px' },
    se: { bottom: '-10px', right: '-10px' },
    s: { bottom: '-10px', left: 'calc(50% - 10px)' },
    sw: { bottom: '-10px', left: '-10px' },
    w: { top: 'calc(50% - 10px)', left: '-10px' },
  };
  return positions[handle];
}
