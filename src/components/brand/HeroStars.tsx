import { Box } from '@chakra-ui/react';

interface HeroStar {
  color: '#FEF1CF' | '#0032A8';
  size: number;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  duration: string;
  delay: string;
}

const clusterStars: readonly HeroStar[] = [
  {
    color: '#FEF1CF',
    size: 14,
    top: '-4%',
    left: '10%',
    duration: '2.4s',
    delay: '0.1s',
  },
  {
    color: '#0032A8',
    size: 18,
    top: '2%',
    right: '-2%',
    duration: '3.2s',
    delay: '0.7s',
  },
  {
    color: '#FEF1CF',
    size: 11,
    top: '18%',
    left: '-3%',
    duration: '2.7s',
    delay: '1.3s',
  },
  {
    color: '#0032A8',
    size: 13,
    top: '28%',
    right: '-4%',
    duration: '3.6s',
    delay: '0.4s',
  },
  {
    color: '#FEF1CF',
    size: 16,
    top: '46%',
    left: '-5%',
    duration: '2.9s',
    delay: '1.8s',
  },
  {
    color: '#0032A8',
    size: 10,
    top: '58%',
    right: '-3%',
    duration: '3.4s',
    delay: '2.2s',
  },
  {
    color: '#FEF1CF',
    size: 12,
    bottom: '8%',
    left: '-2%',
    duration: '2.2s',
    delay: '0.9s',
  },
  {
    color: '#0032A8',
    size: 15,
    bottom: '-2%',
    right: '12%',
    duration: '3.8s',
    delay: '1.5s',
  },
  {
    color: '#FEF1CF',
    size: 9,
    top: '-8%',
    left: '72%',
    duration: '2.5s',
    delay: '0.3s',
  },
  {
    color: '#0032A8',
    size: 12,
    bottom: '2%',
    right: '-8%',
    duration: '3.0s',
    delay: '1.1s',
  },
  {
    color: '#FEF1CF',
    size: 10,
    top: '-6%',
    left: '38%',
    duration: '2.3s',
    delay: '0.2s',
  },
  {
    color: '#0032A8',
    size: 14,
    top: '12%',
    left: '-7%',
    duration: '2.8s',
    delay: '0.5s',
  },
  {
    color: '#FEF1CF',
    size: 8,
    top: '36%',
    right: '-6%',
    duration: '3.3s',
    delay: '0.8s',
  },
  {
    color: '#0032A8',
    size: 11,
    bottom: '12%',
    left: '-6%',
    duration: '3.7s',
    delay: '1.0s',
  },
  {
    color: '#FEF1CF',
    size: 15,
    bottom: '-6%',
    left: '28%',
    duration: '3.9s',
    delay: '1.2s',
  },
  {
    color: '#0032A8',
    size: 9,
    top: '72%',
    right: '-5%',
    duration: '4.2s',
    delay: '1.4s',
  },
];

interface OpenStar {
  color: '#FEF1CF' | '#0032A8';
  size: number;
  top: { base: string; lg: string };
  left: { base: string; lg: string };
  duration: string;
  delay: string;
}

const openStars: readonly OpenStar[] = [
  {
    color: '#FEF1CF',
    size: 17,
    top: { base: '3%', lg: '8%' },
    left: { base: '78%', lg: '46%' },
    duration: '3.5s',
    delay: '1.6s',
  },
  {
    color: '#0032A8',
    size: 11,
    top: { base: '46%', lg: '86%' },
    left: { base: '6%', lg: '8%' },
    duration: '2.6s',
    delay: '2.0s',
  },
  {
    color: '#FEF1CF',
    size: 13,
    top: { base: '3%', lg: '88%' },
    left: { base: '62%', lg: '36%' },
    duration: '3.1s',
    delay: '2.4s',
  },
  {
    color: '#0032A8',
    size: 16,
    top: { base: '42%', lg: '18%' },
    left: { base: '92%', lg: '94%' },
    duration: '4.0s',
    delay: '0.6s',
  },
  {
    color: '#FEF1CF',
    size: 10,
    top: { base: '2%', lg: '4%' },
    left: { base: '48%', lg: '28%' },
    duration: '4.4s',
    delay: '1.7s',
  },
  {
    color: '#0032A8',
    size: 12,
    top: { base: '40%', lg: '72%' },
    left: { base: '90%', lg: '4%' },
    duration: '2.1s',
    delay: '1.9s',
  },
  {
    color: '#FEF1CF',
    size: 14,
    top: { base: '94%', lg: '92%' },
    left: { base: '8%', lg: '52%' },
    duration: '4.6s',
    delay: '2.1s',
  },
  {
    color: '#0032A8',
    size: 9,
    top: { base: '34%', lg: '62%' },
    left: { base: '88%', lg: '42%' },
    duration: '4.8s',
    delay: '2.3s',
  },
];

function StarMark({ color, size }: { color: string; size: number }) {
  return (
    <svg
      viewBox="0 0 7 7"
      width={size}
      height={size}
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

function Star({ star }: { star: HeroStar }) {
  return (
    <Box
      className="hero-star"
      aria-hidden="true"
      position="absolute"
      top={star.top}
      right={star.right}
      bottom={star.bottom}
      left={star.left}
      style={{
        animationDuration: star.duration,
        animationDelay: star.delay,
      }}
    >
      <StarMark color={star.color} size={star.size} />
    </Box>
  );
}

export function CompactStars() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      inset="0"
      pointerEvents="none"
      zIndex="1"
    >
      {clusterStars.map((star) => (
        <Star key={`${star.duration}-${star.delay}`} star={star} />
      ))}
    </Box>
  );
}

export function HeroStars() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      inset="0"
      pointerEvents="none"
      zIndex="1"
    >
      {openStars.map((star) => (
        <Box
          key={`${star.duration}-${star.delay}`}
          className="hero-star"
          aria-hidden="true"
          position="absolute"
          top={star.top}
          left={star.left}
          style={{
            animationDuration: star.duration,
            animationDelay: star.delay,
          }}
        >
          <StarMark color={star.color} size={star.size} />
        </Box>
      ))}
    </Box>
  );
}
