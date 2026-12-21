import Image from 'next/image';

interface PocketMarkProps {
  size?: number;
}

export function PocketMark({ size = 32 }: PocketMarkProps) {
  return (
    <Image
      src="/brand/pocket-hero-compact.png"
      alt=""
      width={615}
      height={804}
      unoptimized
      style={{
        imageRendering: 'pixelated',
        width: `${size}px`,
        height: 'auto',
        display: 'block',
      }}
    />
  );
}
