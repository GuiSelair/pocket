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
      className="hero-doodle-icon"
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

function PixelGrid({ rows }: { rows: readonly string[] }) {
  return (
    <PixelSvg viewBox="0 0 16 16" width={40} height={40}>
      {rows.flatMap((row, y) =>
        [...row].flatMap((cell, x) =>
          cell === '#'
            ? [
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width="1"
                  height="1"
                  fill={cobalt}
                />,
              ]
            : [],
        ),
      )}
    </PixelSvg>
  );
}

function FileMark() {
  return (
    <PixelGrid
      rows={[
        '................',
        '...#########....',
        '...#.......##...',
        '...#.......##...',
        '...#........#...',
        '...#..#####.#...',
        '...#........#...',
        '...#..#####.#...',
        '...#........#...',
        '...#..####..#...',
        '...#........#...',
        '...#........#...',
        '...##########...',
        '................',
        '................',
        '................',
      ]}
    />
  );
}

function CameraMark() {
  return (
    <PixelGrid
      rows={[
        '................',
        '.....######.....',
        '.....######..##.',
        '..##############',
        '..#............#',
        '..#....####....#',
        '..#...#....#...#',
        '..#...#.##.#...#',
        '..#...#....#...#',
        '..#....####....#',
        '..#............#',
        '..##############',
        '................',
        '................',
        '................',
        '................',
      ]}
    />
  );
}

const loadingSegments = [
  { x: 7, y: 1, opacity: 1 },
  { x: 11, y: 3, opacity: 0.88 },
  { x: 13, y: 7, opacity: 0.76 },
  { x: 11, y: 11, opacity: 0.64 },
  { x: 7, y: 13, opacity: 0.54 },
  { x: 3, y: 11, opacity: 0.46 },
  { x: 1, y: 7, opacity: 0.4 },
  { x: 3, y: 3, opacity: 0.34 },
] as const;

function LoadingMark() {
  return (
    <svg
      className="hero-doodle-icon hero-load-spin"
      viewBox="0 0 16 16"
      width={40}
      height={40}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {loadingSegments.map((segment) => (
        <rect
          key={`${segment.x}-${segment.y}`}
          className="hero-load-seg"
          x={segment.x}
          y={segment.y}
          width="2"
          height="2"
          fill={cobalt}
          opacity={segment.opacity}
        />
      ))}
    </svg>
  );
}

const doodles = [
  {
    name: 'file',
    top: { base: '3%', lg: '8%' },
    left: { base: '5%', lg: '34%' },
    duration: '5.8s',
    delay: '0.3s',
    mark: <FileMark />,
  },
  {
    name: 'camera',
    top: { base: '88%', lg: '84%' },
    left: { base: '16%', lg: '18%' },
    duration: '6.4s',
    delay: '1.1s',
    mark: <CameraMark />,
  },
  {
    name: 'loading',
    top: { base: '90%', lg: '86%' },
    left: { base: '72%', lg: '44%' },
    duration: '5.2s',
    delay: '1.7s',
    mark: <LoadingMark />,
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
          data-hero-doodle={doodle.name}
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
