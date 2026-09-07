"use client";

import { useState, useEffect, type FormEvent, type ChangeEvent, type ClipboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Barcode } from "@/components/ui/Barcode";
import { Sticker } from "@/components/ui/Sticker";
import { NoiseOverlay } from "@/components/ui/NoiseOverlay";

export function LoginClient() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [isMasked, setIsMasked] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState<number | null>(null);

  // Countdown timer for 429 rate limit
  useEffect(() => {
    if (retryCountdown === null || retryCountdown <= 0) return;
    const timer = setInterval(() => {
      setRetryCountdown((prev) => (prev && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [retryCountdown]);

  const formatCode = (raw: string) => {
    // Strip non-alphanumeric and uppercase
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");

    // Must start with NEO
    let result = "";
    if (clean.length <= 3) {
      return clean;
    }

    result = "NEO-" + clean.slice(3, 9);
    if (clean.length > 9) {
      result += "-" + clean.slice(9, 25);
    }

    return result;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCode(e.target.value);
    setCode(formatted);
    if (error) setError(null);
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    const formatted = formatCode(pasted);
    setCode(formatted);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || retryCountdown !== null || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      if (res.status === 429) {
        setError("Too many failed attempts. Try again in 15 minutes.");
        setRetryCountdown(900); // 15 minutes
        setIsLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: "That code isn't valid." }));
        setError(data.error || "That code isn't valid.");
        setIsLoading(false);
        return;
      }

      // Success: redirect to team panel
      router.push("/panel");
      router.refresh();
    } catch {
      setError("Network fault during authentication. Please retry.");
      setIsLoading(false);
    }
  };

  return (
    <main
      style={{ backgroundColor: "var(--acid)", color: "var(--ink)" }}
      className="min-h-screen w-full flex flex-col justify-between p-4 sm:p-8 md:p-12 relative overflow-x-hidden select-none"
    >
      <NoiseOverlay opacity={0.04} />

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between z-10 gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span
            style={{ fontFamily: "var(--font-display)" }}
            className="text-2xl sm:text-3xl uppercase tracking-tight"
          >
            NEOSTUDIO
          </span>
          <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-[var(--ink)] text-[var(--paper)] px-2 py-0.5">
            PANEL GATE
          </span>
        </div>

        <div className="self-start sm:self-auto">
          <Sticker rotation={-3} surface="paper" pill={true}>
            BEARER AUTH
          </Sticker>
        </div>
      </div>

      {/* Main card */}
      <div className="my-auto w-full max-w-xl mx-auto z-10 py-8 sm:py-12">
        <div
          style={{
            backgroundColor: "var(--paper)",
            border: "var(--border-thick)",
            boxShadow: "var(--shadow-md)",
          }}
          className="p-5 sm:p-10 flex flex-col gap-6 sm:gap-8"
        >
          <div className="flex flex-col gap-2 border-b-[3px] border-[var(--ink)] pb-4">
            <h1
              style={{ fontFamily: "var(--font-display)" }}
              className="text-3xl sm:text-4xl uppercase tracking-tight"
            >
              Access Authentication
            </h1>
            <p className="font-mono text-xs text-[var(--smoke)] uppercase tracking-wider">
              ENTER YOUR PERSONAL BEARER ACCESS CODE
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="access-code"
                  className="font-mono text-xs uppercase font-bold tracking-wider"
                >
                  Access Code
                </label>
                <button
                  type="button"
                  onClick={() => setIsMasked(!isMasked)}
                  className="font-mono text-xs uppercase font-bold text-[var(--electric)] hover:underline cursor-pointer min-h-[44px] flex items-center px-1"
                >
                  {isMasked ? "[SHOW CODE]" : "[HIDE CODE]"}
                </button>
              </div>

              <div className="relative">
                <input
                  id="access-code"
                  type={isMasked ? "password" : "text"}
                  value={code}
                  onChange={handleInputChange}
                  onPaste={handlePaste}
                  placeholder="NEO-XXXXXX-YYYYYYYYYYYYYYYY"
                  autoComplete="off"
                  spellCheck="false"
                  autoCapitalize="characters"
                  disabled={retryCountdown !== null || isLoading}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "auth-error" : undefined}
                  style={{
                    border: error ? "3px solid var(--flare)" : "var(--border)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                  className="w-full min-h-[56px] px-3 sm:px-4 py-3 bg-[var(--paper)] font-mono text-sm sm:text-xl font-bold tracking-wider sm:tracking-widest uppercase focus-visible:outline-[var(--ring)] focus-visible:outline-offset-[var(--ring-offset)]"
                />
              </div>

              {error && (
                <div
                  id="auth-error"
                  role="alert"
                  className="p-3 bg-[var(--flare)] text-[var(--ink)] font-mono text-xs font-bold border-[3px] border-[var(--ink)] mt-2"
                >
                  {error}
                </div>
              )}

              {retryCountdown !== null && (
                <div
                  role="status"
                  className="p-3 bg-[var(--lemon)] text-[var(--ink)] font-mono text-xs font-bold border-[3px] border-[var(--ink)] mt-2"
                >
                  RATE LIMIT ACTIVE: Retry enabled in {Math.floor(retryCountdown / 60)}m{" "}
                  {retryCountdown % 60}s
                </div>
              )}
            </div>

            <Button
              type="submit"
              variant="solid"
              surface="acid"
              size="lg"
              disabled={isLoading || !code.trim() || retryCountdown !== null}
            >
              {isLoading ? "VERIFYING CREDENTIAL..." : "AUTHENTICATE"}
            </Button>
          </form>

          {/* Guidance copy */}
          <div className="flex flex-col gap-2 font-mono text-xs border-t-[3px] border-[var(--ink)] pt-4 text-[var(--smoke)]">
            <p className="font-bold text-[var(--ink)]">
              This code is personal. Do not share it.
            </p>
            <p>
              Lost your code? Ask a team admin to issue a new one.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 z-10 font-mono text-xs">
        <span className="text-[var(--ink)] font-bold">
          NEOSTUDIO // SECURE TRANSMISSION
        </span>
        <Barcode height={24} width={120} />
      </div>
    </main>
  );
}
