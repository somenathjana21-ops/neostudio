import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";
import { Button } from "./Button";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  surface?: SurfaceKey;
}

export function ErrorState({
  title = "System fault detected",
  description = "A operation failed to complete. Inspect the state and retry.",
  onRetry,
  retryLabel = "Retry action",
  surface = "paper",
}: ErrorStateProps) {
  const s = SURFACES[surface] ?? SURFACES.paper;

  return (
    <div
      role="alert"
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        border: "3px solid var(--flare)",
        boxShadow: "var(--shadow-md)",
      }}
      className="p-8 text-center flex flex-col items-center justify-center gap-4 max-w-lg mx-auto"
    >
      <div className="font-mono text-xs tracking-widest uppercase font-bold text-[var(--flare)] bg-[var(--ink)] px-2 py-1">
        ERR:CRITICAL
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

      {onRetry && (
        <div className="mt-2">
          <Button variant="solid" surface="flare" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
