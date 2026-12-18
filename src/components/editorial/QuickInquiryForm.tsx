"use client";

import { useState, type FormEvent } from "react";
import { submitInquiryAction } from "@/lib/server/actions/inquiries";

/** Compact footer inquiry — same server action + anti-bot rules as /contact. */
export function QuickInquiryForm() {
  const [mountedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    const result = await submitInquiryAction({
      name: (data.get("name") as string) || "",
      email: (data.get("email") as string) || "",
      message: (data.get("message") as string) || "",
      honeypot: (data.get("honeypot") as string) || undefined,
      renderedAt: mountedAt,
    });
    setSubmitting(false);
    if (!result.success) {
      setError(result.error || "Failed to submit. Please try again.");
    } else {
      setDone(true);
    }
  }

  if (done) {
    return (
      <p role="status" className="font-ed-serif text-2xl italic text-ed-paper">
        Received — we reply within one business day.
      </p>
    );
  }

  const inputCls =
    "w-full min-h-[44px] border-b border-ed-input-dark bg-transparent py-2 text-ed-paper placeholder:text-ed-paper-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid";
  const labelCls =
    "block font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="ed-hp">Leave this field blank</label>
        <input id="ed-hp" name="honeypot" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ed-name" className={labelCls}>Your name *</label>
          <input id="ed-name" name="name" required autoComplete="name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="ed-email" className={labelCls}>Email *</label>
          <input id="ed-email" name="email" type="email" required autoComplete="email" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="ed-message" className={labelCls}>About the project *</label>
        <textarea
          id="ed-message"
          name="message"
          required
          rows={3}
          placeholder="What are we making, and by when?"
          className={`${inputCls} min-h-[44px] resize-y`}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-ed-flare-dark">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[44px] items-center rounded-full bg-ed-paper px-6 text-sm font-medium text-ed-ink transition-opacity disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
      >
        {submitting ? "Sending…" : "Send inquiry ↗"}
      </button>
    </form>
  );
}
