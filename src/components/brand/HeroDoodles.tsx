import type { ReactNode } from 'react';
import { Box } from '@chakra-ui/react';

const cobalt = '#0032A8';

function PixelSvg({
  viewBox,
  width,
  height,
  children,
}: {
  viewBox: string;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={viewBox}
      width={width}
      height={height}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function Cursor() {
  return (
    <PixelSvg viewBox="0 0 7 8" width={20} height={24}>
      <rect x="0" y="0" width="1" height="7" fill={cobalt} />
      <rect x="1" y="1" width="1" height="1" fill={cobalt} />
      <rect x="2" y="2" width="1" height="1" fill={cobalt} />
      <rect x="3" y="3" width="1" height="1" fill={cobalt} />
      <rect x="4" y="4" width="1" height="1" fill={cobalt} />
      <rect x="1" y="5" width="4" height="1" fill={cobalt} />
      <rect x="1" y="6" width="2" height="1" fill={cobalt} />
    </PixelSvg>
  );
}

function FileMark() {
  return (
    <PixelSvg viewBox="0 0 8 10" width={18} height={22}>
      <rect x="1" y="0" width="5" height="1" fill={cobalt} />
      <rect x="1" y="0" width="1" height="10" fill={cobalt} />
      <rect x="6" y="2" width="1" height="8" fill={cobalt} />
      <rect x="1" y="9" width="6" height="1" fill={cobalt} />
      <rect x="5" y="0" width="1" height="3" fill={cobalt} />
      <rect x="5" y="2" width="2" height="1" fill={cobalt} />
      <rect x="3" y="4" width="3" height="1" fill={cobalt} />
      <rect x="3" y="6" width="3" height="1" fill={cobalt} />
    </PixelSvg>
  );
}

function CropFrame() {
  return (
    <PixelSvg viewBox="0 0 9 9" width={20} height={20}>
      <rect x="0" y="0" width="3" height="1" fill={cobalt} />
      <rect x="0" y="0" width="1" height="3" fill={cobalt} />
      <rect x="6" y="0" width="3" height="1" fill={cobalt} />
      <rect x="8" y="0" width="1" height="3" fill={cobalt} />
      <rect x="0" y="8" width="3" height="1" fill={cobalt} />
      <rect x="0" y="6" width="1" height="3" fill={cobalt} />
      <rect x="6" y="8" width="3" height="1" fill={cobalt} />
      <rect x="8" y="6" width="1" height="3" fill={cobalt} />
    </PixelSvg>
  );
}

function Bolt() {
  return (
    <PixelSvg viewBox="0 0 6 8" width={16} height={22}>
      <rect x="3" y="0" width="2" height="2" fill={cobalt} />
      <rect x="2" y="2" width="2" height="2" fill={cobalt} />
      <rect x="1" y="3" width="4" height="2" fill={cobalt} />
      <rect x="2" y="5" width="2" height="2" fill={cobalt} />
      <rect x="1" y="6" width="2" height="2" fill={cobalt} />
    </PixelSvg>
  );
}

function Hourglass() {
  return (
    <PixelSvg viewBox="0 0 7 9" width={16} height={22}>
      <rect x="0" y="0" width="7" height="1" fill={cobalt} />
      <rect x="1" y="1" width="5" height="1" fill={cobalt} />
      <rect x="2" y="2" width="3" height="1" fill={cobalt} />
      <rect x="3" y="3" width="1" height="3" fill={cobalt} />
      <rect x="2" y="6" width="3" height="1" fill={cobalt} />
      <rect x="1" y="7" width="5" height="1" fill={cobalt} />
      <rect x="0" y="8" width="7" height="1" fill={cobalt} />
    </PixelSvg>
  );
}

function Diamond() {
  return (
    <PixelSvg viewBox="0 0 7 7" width={16} height={16}>
      <rect x="3" y="0" width="1" height="1" fill={cobalt} />
      <rect x="2" y="1" width="3" height="1" fill={cobalt} />
      <rect x="1" y="2" width="5" height="1" fill={cobalt} />
      <rect x="0" y="3" width="7" height="1" fill={cobalt} />
      <rect x="1" y="4" width="5" height="1" fill={cobalt} />
      <rect x="2" y="5" width="3" height="1" fill={cobalt} />
      <rect x="3" y="6" width="1" height="1" fill={cobalt} />
    </PixelSvg>
  );
}

const doodles = [
  {
    name: 'cursor',
    top: { base: '44%', lg: '78%' },
    left: { base: '84%', lg: '58%' },
    mark: <Cursor />,
  },
  {
    name: 'file',
    top: { base: '48%', lg: '14%' },
    left: { base: '4%', lg: '40%' },
    mark: <FileMark />,
  },
  {
    name: 'crop',
    top: { base: '90%', lg: '84%' },
    left: { base: '78%', lg: '30%' },
    mark: <CropFrame />,
  },
  {
    name: 'bolt',
    top: { base: '52%', lg: '88%' },
    left: { base: '6%', lg: '54%' },
    mark: <Bolt />,
  },
  {
    name: 'hourglass',
    top: { base: '2%', lg: '10%' },
    left: { base: '88%', lg: '54%' },
    mark: <Hourglass />,
  },
  {
    name: 'diamond',
    top: { base: '86%', lg: '90%' },
    left: { base: '12%', lg: '18%' },
    mark: <Diamond />,
  },
] as const;

export function HeroDoodles() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      inset="0"
      pointerEvents="none"
      zIndex="1"
    >
      {doodles.map((doodle) => (
        <Box
          key={doodle.name}
          className="hero-doodle"
          aria-hidden="true"
          position="absolute"
          top={doodle.top}
          left={doodle.left}
        >
          {doodle.mark}
        </Box>
      ))}
    </Box>
  );
}
