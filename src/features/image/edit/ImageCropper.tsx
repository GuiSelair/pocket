'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import { Box } from '@chakra-ui/react';

import {
  moveCrop,
  resizeCrop,
  type CropAspect,
  type CropHandle,
  type CropRect,
} from '../lib/cropGeometry';

const HANDLES: CropHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

const HANDLE_CURSOR: Record<CropHandle, string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
};

interface ImageCropperProps {
  src: string;
  alt: string;
  filter?: string;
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
  filter,
  crop,
  aspect,
  imageWidth,
  imageHeight,
  onCropChange,
}: ImageCropperProps) {
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const cropRef = useRef(crop);
  const aspectRef = useRef(aspect);
  const sizeRef = useRef({ imageWidth, imageHeight });
  const onCropChangeRef = useRef(onCropChange);

  useEffect(() => {
    cropRef.current = crop;
    aspectRef.current = aspect;
    sizeRef.current = { imageWidth, imageHeight };
    onCropChangeRef.current = onCropChange;
  }, [aspect, crop, imageHeight, imageWidth, onCropChange]);

  function imageSize() {
    const rect = imageBoxRef.current?.getBoundingClientRect();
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
      crop: cropRef.current,
    };
  }

  useEffect(() => {
    function handlePointerMove(event: globalThis.PointerEvent) {
      const drag = dragRef.current;
      if (!drag) return;

      const size = imageSize();
      const dx = (event.clientX - drag.startX) / size.width;
      const dy = (event.clientY - drag.startY) / size.height;

      if (drag.handle === 'move') {
        onCropChangeRef.current(moveCrop(drag.crop, dx, dy));
        return;
      }

      onCropChangeRef.current(
        resizeCrop(
          drag.crop,
          drag.handle,
          dx,
          dy,
          aspectRef.current,
          sizeRef.current.imageWidth,
          sizeRef.current.imageHeight,
        ),
      );
    }

    function handlePointerUp() {
      dragRef.current = null;
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  return (
    <Box
      data-testid="crop-stage"
      position="relative"
      w="100%"
      h="320px"
      overflow="hidden"
      display="flex"
      alignItems="center"
      justifyContent="center"
      style={{ touchAction: 'none' }}
    >
      <Box
        ref={imageBoxRef}
        position="relative"
        maxW="100%"
        maxH="100%"
        lineHeight="0"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: '320px',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            filter,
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
          boxShadow="0 0 0 9999px rgba(8, 6, 16, 0.55)"
          onPointerDown={(event) => handlePointerDown(event, 'move')}
        >
          {HANDLES.map((handle) => (
            <Box
              key={handle}
              data-testid={`crop-handle-${handle}`}
              position="absolute"
              cursor={HANDLE_CURSOR[handle]}
              {...handleHitArea(handle)}
              onPointerDown={(event) => handlePointerDown(event, handle)}
            >
              {isCornerHandle(handle) ? (
                <Box
                  data-testid={`crop-handle-mark-${handle}`}
                  position="absolute"
                  top="50%"
                  left="50%"
                  w="10px"
                  h="10px"
                  bg="brand.cream"
                  borderWidth="1px"
                  borderColor="cobalt.400"
                  transform="translate(-50%, -50%)"
                />
              ) : null}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function isCornerHandle(handle: CropHandle) {
  return handle.length === 2;
}

function handleHitArea(handle: CropHandle) {
  const areas: Record<CropHandle, Record<string, string>> = {
    n: {
      top: '-8px',
      left: '12px',
      right: '12px',
      h: '16px',
    },
    s: {
      bottom: '-8px',
      left: '12px',
      right: '12px',
      h: '16px',
    },
    e: {
      right: '-8px',
      top: '12px',
      bottom: '12px',
      w: '16px',
    },
    w: {
      left: '-8px',
      top: '12px',
      bottom: '12px',
      w: '16px',
    },
    nw: { top: '-8px', left: '-8px', w: '18px', h: '18px' },
    ne: { top: '-8px', right: '-8px', w: '18px', h: '18px' },
    se: { bottom: '-8px', right: '-8px', w: '18px', h: '18px' },
    sw: { bottom: '-8px', left: '-8px', w: '18px', h: '18px' },
  };
  return areas[handle];
}
