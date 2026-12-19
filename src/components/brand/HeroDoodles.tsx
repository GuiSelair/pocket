import { Box } from '@chakra-ui/react';

function Sparkle({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      width="28"
      height="28"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="0" width="1" height="7" fill={color} />
      <rect x="0" y="3" width="7" height="1" fill={color} />
      <rect x="2" y="2" width="3" height="3" fill={color} />
    </svg>
  );
}

function Bolt() {
  return (
    <svg
      viewBox="0 0 6 8"
      width="22"
      height="28"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="0" width="2" height="2" fill="#0032A8" />
      <rect x="2" y="2" width="2" height="2" fill="#0032A8" />
      <rect x="1" y="3" width="4" height="2" fill="#0032A8" />
      <rect x="2" y="5" width="2" height="2" fill="#0032A8" />
      <rect x="1" y="6" width="2" height="2" fill="#0032A8" />
    </svg>
  );
}

function Cursor() {
  return (
    <svg
      viewBox="0 0 7 8"
      width="22"
      height="26"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0" y="0" width="1" height="7" fill="#FEF1CF" />
      <rect x="1" y="1" width="1" height="1" fill="#FEF1CF" />
      <rect x="2" y="2" width="1" height="1" fill="#FEF1CF" />
      <rect x="3" y="3" width="1" height="1" fill="#FEF1CF" />
      <rect x="4" y="4" width="1" height="1" fill="#FEF1CF" />
      <rect x="1" y="5" width="4" height="1" fill="#FEF1CF" />
      <rect x="1" y="6" width="2" height="1" fill="#FEF1CF" />
    </svg>
  );
}

export function HeroDoodles() {
  return (
    <Box aria-hidden="true" position="absolute" inset="0" pointerEvents="none">
      <Box position="absolute" top="2%" left="4%">
        <Sparkle color="#FEF1CF" />
      </Box>
      <Box position="absolute" top="0" right="2%">
        <Sparkle color="#0032A8" />
      </Box>
      <Box position="absolute" bottom="28%" left="0">
        <Bolt />
      </Box>
      <Box position="absolute" right="0" bottom="8%">
        <Cursor />
      </Box>
    </Box>
  );
}
