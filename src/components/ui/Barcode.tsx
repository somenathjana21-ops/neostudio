interface BarcodeProps {
  height?: number;
  width?: number | string;
  className?: string;
}

export function Barcode({ height = 40, width = 160, className = "" }: BarcodeProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        height: `${height}px`,
        width: typeof width === "number" ? `${width}px` : width,
        backgroundImage: `repeating-linear-gradient(
          to right,
          var(--ink),
          var(--ink) 2px,
          transparent 2px,
          transparent 4px,
          var(--ink) 4px,
          var(--ink) 7px,
          transparent 7px,
          transparent 11px,
          var(--ink) 11px,
          var(--ink) 14px,
          transparent 14px,
          transparent 16px
        )`,
      }}
      className={`select-none pointer-events-none ${className}`}
    />
  );
}
