"use client";

import React, { useState } from "react";
import { submitInquiryAction } from "@/lib/server/actions/inquiries";
import { Button } from "@/components/ui/Button";

const BUDGET_OPTIONS = [
  "<$15K (RAPID FLAGSHIP)",
  "$15K - $35K (FULL ARCHITECTURE)",
  "$35K - $75K (COMPREHENSIVE PROTOCOL)",
  "$75K+ (ENTERPRISE / LONG-TERM)",
];

export function ContactForm() {
  const [mountedAt] = useState<number>(() => Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: (formData.get("name") as string) || "",
      email: (formData.get("email") as string) || "",
      company: (formData.get("company") as string) || undefined,
      budget: (formData.get("budget") as string) || undefined,
      message: (formData.get("message") as string) || "",
      honeypot: (formData.get("honeypot") as string) || undefined,
      renderedAt: mountedAt,
    };

    const result = await submitInquiryAction(payload);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || "Failed to submit inquiry. Please try again.");
    } else {
      setIsSubmitted(true);
    }
  };

  // Success state replaces the form completely
  if (isSubmitted) {
    return (
      <div className="border-3 border-ink bg-acid p-8 sm:p-12 text-ink shadow-[8px_8px_0_0_var(--color-ink)]">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-ink block mb-2">
          {"//"} TRANSMISSION CONFIRMED
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-ink">
          INQUIRY RECEIVED.
        </h2>
        <p className="mt-4 font-mono text-sm sm:text-base text-ink uppercase leading-relaxed max-w-lg">
          YOUR BRIEF HAS BEEN DISPATCHED TO THE COLLECTIVE. WE CONDUCT INTAKE REVIEWS ASYNCHRONOUSLY AND RESPOND WITHIN 24 HOURS.
        </p>

        <div className="mt-8">
          <Button
            type="button"
            surface="paper"
            size="md"
            onClick={() => setIsSubmitted(false)}
          >
            DISPATCH ANOTHER INQUIRY →
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-3 border-ink bg-paper p-6 sm:p-10 shadow-[8px_8px_0_0_var(--color-ink)] space-y-6"
    >
      <div className="border-b-2 border-ink pb-4">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-1">
          {"//"} INTAKE FORM
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-ink">
          INITIATE A COMMISSION
        </h2>
      </div>

      {error && (
        <div
          id="contact-form-error"
          role="alert"
          className="border-2 border-ink bg-flare p-3 font-mono text-xs font-bold uppercase text-paper shadow-[3px_3px_0_0_var(--color-ink)]"
        >
          ⚠ {error}
        </div>
      )}

      {/* Honeypot hidden input */}
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="website-hp">Leave this field blank</label>
        <input
          id="website-hp"
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Name & Email Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label
            htmlFor="name"
            className="font-mono text-xs font-bold uppercase tracking-wider text-ink block"
          >
            YOUR NAME <span className="text-flare">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            aria-describedby={error ? "contact-form-error" : undefined}
            placeholder="e.g. Satoshi Nakamoto"
            className="w-full min-h-[44px] border-2 border-ink bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-muted focus:bg-paper-dark focus:outline-none focus:ring-2 focus:ring-electric"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="email"
            className="font-mono text-xs font-bold uppercase tracking-wider text-ink block"
          >
            EMAIL ADDRESS <span className="text-flare">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            aria-describedby={error ? "contact-form-error" : undefined}
            placeholder="e.g. satoshi@domain.org"
            className="w-full min-h-[44px] border-2 border-ink bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-muted focus:bg-paper-dark focus:outline-none focus:ring-2 focus:ring-electric"
          />
        </div>
      </div>

      {/* Company & Budget Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label
            htmlFor="company"
            className="font-mono text-xs font-bold uppercase tracking-wider text-ink block"
          >
            ORGANIZATION / PROJECT
          </label>
          <input
            id="company"
            name="company"
            type="text"
            placeholder="e.g. Autonomous Foundation"
            className="w-full min-h-[44px] border-2 border-ink bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-muted focus:bg-paper-dark focus:outline-none focus:ring-2 focus:ring-electric"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="budget"
            className="font-mono text-xs font-bold uppercase tracking-wider text-ink block"
          >
            BUDGET PARAMETER
          </label>
          <select
            id="budget"
            name="budget"
            className="w-full min-h-[44px] border-2 border-ink bg-paper px-3 py-2 font-mono text-xs font-bold text-ink focus:bg-paper-dark focus:outline-none focus:ring-2 focus:ring-electric"
          >
            <option value="">SELECT ESTIMATED BUDGET...</option>
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Message Textarea */}
      <div className="space-y-1">
        <label
          htmlFor="message"
          className="font-mono text-xs font-bold uppercase tracking-wider text-ink block"
        >
          BRIEF & OBJECTIVES <span className="text-flare">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Describe what you want to build, timeline requirements, and why you refuse standard templates..."
          className="w-full border-2 border-ink bg-paper p-3 font-mono text-sm text-ink placeholder:text-muted focus:bg-paper-dark focus:outline-none focus:ring-2 focus:ring-electric resize-y"
        />
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <Button
          type="submit"
          surface="acid"
          size="lg"
          disabled={isSubmitting}
          className="w-full sm:w-auto shadow-[4px_4px_0_0_var(--color-ink)]"
        >
          {isSubmitting ? "TRANSMITTING BRIEF..." : "TRANSMIT COMMISSION BRIEF →"}
        </Button>
      </div>
    </form>
  );
}
