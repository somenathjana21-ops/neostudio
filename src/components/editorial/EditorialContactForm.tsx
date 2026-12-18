"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { submitInquiryAction } from "@/lib/server/actions/inquiries";

const BUDGET_OPTIONS = [
  "<$15K (RAPID FLAGSHIP)",
  "$15K - $35K (FULL ARCHITECTURE)",
  "$35K - $75K (COMPREHENSIVE PROTOCOL)",
  "$75K+ (ENTERPRISE / LONG-TERM)",
];

const ERROR_ID = "ed-contact-error";

function fieldValue(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Full editorial inquiry form. Reuses the public action and its anti-bot rules. */
export function EditorialContactForm() {
  const [mountedAt, setMountedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (done) confirmationRef.current?.focus();
  }, [done]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    try {
      const result = await submitInquiryAction({
        name: fieldValue(formData, "name"),
        email: fieldValue(formData, "email"),
        company: fieldValue(formData, "company") || undefined,
        budget: fieldValue(formData, "budget") || undefined,
        message: fieldValue(formData, "message"),
        honeypot: fieldValue(formData, "honeypot") || undefined,
        renderedAt: mountedAt,
      });

      if (!result.success) {
        setError(result.error ?? "Failed to submit inquiry. Please try again.");
        return;
      }

      setDone(true);
    } catch {
      setError("Failed to submit inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <section
        data-contact-success
        role="status"
        aria-live="polite"
        className="border-t border-ed-hairline-light pt-10"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
          Brief received
        </p>
        <h2
          ref={confirmationRef}
          tabIndex={-1}
          className="mt-4 font-ed-serif text-[clamp(2.25rem,4.5vw,4rem)] leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ed-cobalt"
        >
          We have it.
        </h2>
        <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-ed-ink-muted">
          A senior member of the collective will read the brief and reply within
          one business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setMountedAt(Date.now());
            setError(null);
            setDone(false);
          }}
          className="mt-8 inline-flex min-h-[44px] items-center rounded-full border border-ed-ink px-5 text-sm font-medium text-ed-ink transition-colors hover:bg-ed-ink hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
        >
          Send another brief
        </button>
      </section>
    );
  }

  const inputClass =
    "min-h-[44px] w-full border-b border-ed-input-light bg-transparent py-2.5 text-ed-ink placeholder:text-ed-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt";
  const labelClass =
    "block font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted";

  return (
    <form
      data-contact-form
      onSubmit={handleSubmit}
      aria-busy={submitting}
      className="pt-2 lg:border-t lg:border-ed-hairline-light lg:pt-8"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
        Project inquiry
      </p>
      <h2 className="mt-3 font-ed-serif text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.02]">
        Tell us what we are making.
      </h2>

      {error && (
        <p
          data-contact-error
          id={ERROR_ID}
          role="alert"
          className="mt-6 border-l-2 border-ed-flare pl-4 text-sm font-medium text-ed-flare"
        >
          {error}
        </p>
      )}

      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="ed-contact-hp">Leave this field blank</label>
        <input
          id="ed-contact-hp"
          name="honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="mt-9 grid gap-x-6 gap-y-7 sm:grid-cols-2">
        <div>
          <label htmlFor="ed-contact-name" className={labelClass}>
            Name *
          </label>
          <input
            id="ed-contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            aria-describedby={error ? ERROR_ID : undefined}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="ed-contact-email" className={labelClass}>
            Email *
          </label>
          <input
            id="ed-contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-describedby={error ? ERROR_ID : undefined}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-7">
        <label htmlFor="ed-contact-company" className={labelClass}>
          Company or organisation
        </label>
        <input
          id="ed-contact-company"
          name="company"
          type="text"
          maxLength={100}
          autoComplete="organization"
          className={inputClass}
        />
      </div>

      <fieldset className="mt-8">
        <legend className={labelClass}>Budget band</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {BUDGET_OPTIONS.map((option) => (
            <label key={option} className="relative block cursor-pointer">
              <input
                type="radio"
                name="budget"
                value={option}
                className="peer sr-only"
              />
              <span className="flex min-h-[44px] items-center justify-between gap-3 rounded-full border border-ed-input-light px-4 text-xs font-medium uppercase tracking-[0.04em] text-ed-ink transition-colors peer-checked:border-ed-ink peer-checked:bg-ed-ink peer-checked:text-ed-paper peer-checked:[&>.check-mark]:inline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ed-cobalt">
                <span>{option}</span>
                <span aria-hidden="true" className="check-mark hidden shrink-0">
                  ✓
                </span>
              </span>
            </label>
          ))}
          <label className="relative block cursor-pointer sm:col-span-2">
            <input type="radio" name="budget" value="" className="peer sr-only" />
            <span className="flex min-h-[44px] items-center justify-between gap-3 rounded-full border border-ed-input-light px-4 text-xs font-medium uppercase tracking-[0.04em] text-ed-ink transition-colors peer-checked:border-ed-ink peer-checked:bg-ed-ink peer-checked:text-ed-paper peer-checked:[&>.check-mark]:inline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ed-cobalt">
              <span>Not sure yet</span>
              <span aria-hidden="true" className="check-mark hidden shrink-0">
                ✓
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="mt-8">
        <label htmlFor="ed-contact-message" className={labelClass}>
          The brief *
        </label>
        <textarea
          id="ed-contact-message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          aria-describedby={error ? ERROR_ID : undefined}
          placeholder="What are we making, what must it do, and when does it need to ship?"
          className={`${inputClass} min-h-[116px] resize-y`}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] items-center rounded-full bg-ed-ink px-6 text-sm font-medium text-ed-paper transition-opacity disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
        >
          {submitting ? "Sending brief…" : "Send the brief ↗"}
        </button>
        <p aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
          {submitting ? "Sending to the collective" : "We reply within one business day"}
        </p>
      </div>
    </form>
  );
}
