interface HalftoneBlockProps {
  width?: string | number;
  height?: string | number;
  dotColor?: "ink" | "smoke" | "acid";
}

export function HalftoneBlock({
  width = "100%",
  height = "120px",
  dotColor = "ink",
}: HalftoneBlockProps) {
  const dotVar =
    dotColor === "acid"
      ? "var(--acid)"
      : dotColor === "smoke"
      ? "var(--smoke)"
      : "var(--ink)";

  return (
    <div
      aria-hidden="true"
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        backgroundImage: `radial-gradient(${dotVar} 1.5px, transparent 1.5px)`,
        backgroundSize: "8px 8px",
      }}
      className="select-none pointer-events-none opacity-40"
    />
  );
}
