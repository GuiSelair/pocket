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
    <PixelSvg viewBox="0 0 7 8" width={40} height={48}>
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
    <PixelSvg viewBox="0 0 8 10" width={36} height={44}>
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
    <PixelSvg viewBox="0 0 9 9" width={40} height={40}>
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
    <PixelSvg viewBox="0 0 6 8" width={32} height={44}>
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
    <PixelSvg viewBox="0 0 7 9" width={32} height={44}>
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
    <PixelSvg viewBox="0 0 7 7" width={32} height={32}>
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
    top: { base: '42%', lg: '74%' },
    left: { base: '84%', lg: '54%' },
    duration: '5.2s',
    delay: '0.2s',
    mark: <Cursor />,
  },
  {
    name: 'file',
    top: { base: '48%', lg: '12%' },
    left: { base: '4%', lg: '36%' },
    duration: '6.1s',
    delay: '0.8s',
    mark: <FileMark />,
  },
  {
    name: 'crop',
    top: { base: '90%', lg: '82%' },
    left: { base: '62%', lg: '28%' },
    duration: '5.6s',
    delay: '1.4s',
    mark: <CropFrame />,
  },
  {
    name: 'bolt',
    top: { base: '78%', lg: '86%' },
    left: { base: '84%', lg: '48%' },
    duration: '4.8s',
    delay: '1.9s',
    mark: <Bolt />,
  },
  {
    name: 'hourglass',
    top: { base: '2%', lg: '6%' },
    left: { base: '84%', lg: '52%' },
    duration: '6.4s',
    delay: '0.5s',
    mark: <Hourglass />,
  },
  {
    name: 'diamond',
    top: { base: '88%', lg: '88%' },
    left: { base: '8%', lg: '6%' },
    duration: '5.9s',
    delay: '1.1s',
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
          style={{
            animationDuration: doodle.duration,
            animationDelay: doodle.delay,
          }}
        >
          {doodle.mark}
        </Box>
      ))}
    </Box>
  );
}
