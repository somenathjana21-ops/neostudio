import { type SelectHTMLAttributes, forwardRef } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label?: string;
  error?: string;
  hint?: string;
  surface?: SurfaceKey;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      id,
      label,
      error,
      hint,
      surface = "paper",
      options,
      disabled,
      className = "",
      ...props
    },
    ref
  ) {
    const s = SURFACES[surface] ?? SURFACES.paper;
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;

    return (
      <div className={`flex flex-col gap-1.5 w-full ${className}`}>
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

        <div className="relative w-full">
          <select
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
            className="w-full min-h-[44px] px-4 py-2 pr-10 font-mono text-sm tracking-wide appearance-none cursor-pointer disabled:cursor-not-allowed focus-visible:outline-[var(--ring)] focus-visible:outline-offset-[var(--ring-offset)]"
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Custom brutalist arrow indicator */}
          <div
            aria-hidden="true"
            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none font-mono font-bold text-xs"
          >
            ▼
          </div>
        </div>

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
  }
);
