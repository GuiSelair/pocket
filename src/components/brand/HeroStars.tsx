import { Box } from '@chakra-ui/react';

interface HeroStar {
  color: '#FEF1CF' | '#0032A8';
  size: number;
  top: { base: string; lg: string };
  left: { base: string; lg: string };
  duration: string;
  delay: string;
}

const stars: readonly HeroStar[] = [
  {
    color: '#FEF1CF',
    size: 14,
    top: { base: '2%', lg: '6%' },
    left: { base: '86%', lg: '43%' },
    duration: '2.4s',
    delay: '0.1s',
  },
  {
    color: '#0032A8',
    size: 18,
    top: { base: '52%', lg: '12%' },
    left: { base: '90%', lg: '52%' },
    duration: '3.2s',
    delay: '0.7s',
  },
  {
    color: '#FEF1CF',
    size: 11,
    top: { base: '56%', lg: '22%' },
    left: { base: '92%', lg: '61%' },
    duration: '2.7s',
    delay: '1.3s',
  },
  {
    color: '#0032A8',
    size: 13,
    top: { base: '28%', lg: '8%' },
    left: { base: '78%', lg: '94%' },
    duration: '3.6s',
    delay: '0.4s',
  },
  {
    color: '#FEF1CF',
    size: 16,
    top: { base: '58%', lg: '34%' },
    left: { base: '8%', lg: '58%' },
    duration: '2.9s',
    delay: '1.8s',
  },
  {
    color: '#0032A8',
    size: 10,
    top: { base: '42%', lg: '58%' },
    left: { base: '88%', lg: '96%' },
    duration: '3.4s',
    delay: '2.2s',
  },
  {
    color: '#FEF1CF',
    size: 12,
    top: { base: '64%', lg: '88%' },
    left: { base: '4%', lg: '34%' },
    duration: '2.2s',
    delay: '0.9s',
  },
  {
    color: '#0032A8',
    size: 15,
    top: { base: '48%', lg: '78%' },
    left: { base: '72%', lg: '55%' },
    duration: '3.8s',
    delay: '1.5s',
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

export function HeroStars() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      inset="0"
      pointerEvents="none"
      zIndex="1"
    >
      {stars.map((star) => (
        <Box
          key={`${star.color}-${star.duration}-${star.delay}`}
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
