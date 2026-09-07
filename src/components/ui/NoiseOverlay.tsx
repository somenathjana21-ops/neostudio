interface NoiseOverlayProps {
  opacity?: number;
}

export function NoiseOverlay({ opacity = 0.05 }: NoiseOverlayProps) {
  return (
    <div
      aria-hidden="true"
      style={{ opacity: Math.min(opacity, 0.06) }}
      className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="neo-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#neo-noise)" />
      </svg>
    </div>
  );
}
