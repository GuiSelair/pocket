import Image from 'next/image';

export function CompactEmblem() {
  return (
    <Image
      src="/brand/pocket-emblem.png"
      alt=""
      width={304}
      height={541}
      unoptimized
      style={{
        imageRendering: 'pixelated',
        width: '100%',
        height: 'auto',
        display: 'block',
      }}
    />
  );
}
