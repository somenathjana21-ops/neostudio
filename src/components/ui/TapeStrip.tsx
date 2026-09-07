interface TapeStripProps {
  rotation?: number;
  width?: number;
  height?: number;
  className?: string;
}

export function TapeStrip({
  rotation = -12,
  width = 110,
  height = 28,
  className = "",
}: TapeStripProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        transform: `rotate(${rotation}deg)`,
        backgroundColor: "var(--paper)",
        opacity: 0.85,
        borderLeft: "2px dashed var(--smoke)",
        borderRight: "2px dashed var(--smoke)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
      }}
      className={`select-none pointer-events-none z-10 ${className}`}
    />
  );
}
