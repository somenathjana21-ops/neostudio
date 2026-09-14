import { type ReactNode } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";
import { Button } from "./Button";

export interface ToastProps {
  title: string;
  message?: string | ReactNode;
  kind?: "info" | "success" | "error";
  surface?: SurfaceKey;
  onDismiss?: () => void;
}

export function Toast({
  title,
  message,
  kind = "info",
  surface,
  onDismiss,
}: ToastProps) {
  const resolvedSurface: SurfaceKey =
    surface ?? (kind === "error" ? "flare" : kind === "success" ? "acid" : "paper");
  const s = SURFACES[resolvedSurface];
  if (!s) {
    throw new Error(`Toast: unknown surface key "${resolvedSurface}"`);
  }

  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
        boxShadow: "var(--shadow-md)",
      }}
      className="p-4 flex items-start justify-between gap-4 max-w-md w-full relative select-none"
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest">
            [{kind}]
          </span>
          <h4 className="font-mono text-sm uppercase font-bold tracking-wider">
            {title}
          </h4>
        </div>
        {message && <div className="text-xs font-mono opacity-90">{message}</div>}
      </div>

      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          [✕]
        </Button>
      )}
    </div>
  );
}
