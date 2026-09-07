import { type InputHTMLAttributes, forwardRef } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label?: string;
  error?: string;
  hint?: string;
  surface?: SurfaceKey;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { id, label, error, hint, surface = "paper", disabled, ...props },
  ref
) {
  const s = SURFACES[surface] ?? SURFACES.paper;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={id}
          className="font-mono text-xs uppercase font-bold tracking-wider text-[var(--ink)] flex items-center justify-between"
        >
          <span>{label}</span>
          {props.required && (
            <span aria-hidden="true" className="text-[var(--flare)]">
              *
            </span>
          )}
        </label>
      )}

      <input
        ref={ref}
        id={id}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId ?? hintId}
        style={{
          backgroundColor: disabled ? "var(--smoke)" : s.bg,
          color: disabled ? "var(--paper)" : s.fg,
          border: error ? "3px solid var(--flare)" : "var(--border)",
          boxShadow: disabled ? "none" : "var(--shadow-sm)",
          outline: "none",
        }}
        className="w-full min-h-[44px] px-4 py-2 font-mono text-sm tracking-wide disabled:cursor-not-allowed focus-visible:outline-[var(--ring)] focus-visible:outline-offset-[var(--ring-offset)]"
        {...props}
      />

      {hint && !error && (
        <p id={hintId} className="font-mono text-xs text-[var(--smoke)] mt-0.5">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="font-mono text-xs font-bold text-[var(--flare)] mt-0.5"
        >
          {error}
        </p>
      )}
    </div>
  );
});
