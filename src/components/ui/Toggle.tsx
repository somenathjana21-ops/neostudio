"use client";

import { type KeyboardEvent } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export interface ToggleProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  surface?: SurfaceKey;
}

export function Toggle({
  id,
  label,
  checked,
  onChange,
  disabled = false,
  surface = "acid",
}: ToggleProps) {
  const s = SURFACES[surface] ?? SURFACES.acid;

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!disabled) onChange(!checked);
    }
  };

  return (
    <div className="flex items-center gap-3 select-none">
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        onKeyDown={handleKeyDown}
        style={{
          border: "var(--border)",
          backgroundColor: checked ? s.bg : "var(--paper)",
          boxShadow: disabled ? "none" : "var(--shadow-sm)",
        }}
        className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-[var(--ring)] focus-visible:outline-offset-[var(--ring-offset)] before:absolute before:-inset-2 before:content-['']"
      >
        {/* Toggle knob */}
        <span
          style={{
            backgroundColor: "var(--ink)",
            transform: checked ? "translateX(24px)" : "translateX(0px)",
          }}
          className="pointer-events-none inline-block h-6 w-6 transition-transform duration-150 ease-out"
        />
      </button>

      <label
        htmlFor={id}
        onClick={() => !disabled && onChange(!checked)}
        className="font-mono text-xs uppercase font-bold tracking-wider cursor-pointer text-[var(--ink)]"
      >
        {label}
      </label>
    </div>
  );
}
