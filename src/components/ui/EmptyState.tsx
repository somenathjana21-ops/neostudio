import { type ReactNode } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";
import { Button } from "./Button";

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  surface?: SurfaceKey;
  icon?: ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  surface = "paper",
  icon,
}: EmptyStateProps) {
  const s = SURFACES[surface] ?? SURFACES.paper;

  return (
    <div
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
        boxShadow: "var(--shadow-md)",
      }}
      className="p-8 text-center flex flex-col items-center justify-center gap-4 max-w-lg mx-auto"
    >
      <div className="font-mono text-sm tracking-widest uppercase font-bold text-[var(--smoke)]">
        {icon ?? "[EMPTY // VOID]"}
      </div>

      <h3
        style={{ fontFamily: "var(--font-display)" }}
        className="text-2xl uppercase tracking-tight"
      >
        {title}
      </h3>

      <p className="font-body text-sm max-w-sm text-balance">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="mt-2">
          <Button variant="solid" surface="acid" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
