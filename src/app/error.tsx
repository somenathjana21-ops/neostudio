"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { archivoBlack } from "@/lib/shared/fonts";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected errors internally
    console.error("Client caught application error:", error);
  }, [error]);

  return (
    <main
      className={`${archivoBlack.variable} min-h-[70vh] flex flex-col items-center justify-center bg-paper text-ink p-6 sm:p-12 text-center`}
    >
      <div className="max-w-2xl border-3 border-ink bg-paper p-8 sm:p-16 shadow-[10px_10px_0_0_var(--color-ink)]">
        <span className="inline-block border-2 border-ink bg-flare px-3 py-1 font-mono text-xs font-bold uppercase text-paper tracking-widest mb-6">
          STATUS 500 // EXCEPTION ENCOUNTERED
        </span>

        <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight text-ink leading-none">
          SYSTEM INTERRUPT
        </h1>

        <p className="mt-4 font-mono text-xs sm:text-sm text-muted uppercase leading-relaxed max-w-md mx-auto">
          AN UNEXPECTED RUNTIME FAULT OCCURRED. THE STATE HAS BEEN ISOLATED.
        </p>

        {error.digest && (
          <div className="mt-4 font-mono text-[11px] text-muted uppercase">
            DIGEST: {error.digest}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button
            type="button"
            surface="acid"
            size="md"
            onClick={() => reset()}
          >
            RETRY EXECUTION ↺
          </Button>
          <Link href="/">
            <Button surface="paper" size="md">
              RETURN HOME →
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
