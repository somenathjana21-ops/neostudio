interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
}

export function Skeleton({
  width = "100%",
  height = "24px",
  className = "",
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        backgroundColor: "var(--smoke)",
        opacity: 0.25,
        borderRadius: "var(--radius-none)",
      }}
      className={`animate-pulse select-none pointer-events-none ${className}`}
    />
  );
}
