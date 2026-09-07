"use server";

import "server-only";
import { inquirySchema } from "@/lib/shared/schemas";
import { createInquiry } from "@/lib/server/inquiries";

export interface SubmitInquiryResult {
  success: boolean;
  error?: string;
}

export async function submitInquiryAction(
  formData: unknown
): Promise<SubmitInquiryResult> {
  try {
    const parsed = inquirySchema.safeParse(formData);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid form data";
      return { success: false, error: firstError };
    }

    const { name, email, company, budget, message, honeypot, renderedAt } =
      parsed.data;

    // Honeypot check: bot filled hidden input
    if (honeypot && honeypot.length > 0) {
      return { success: false, error: "Submission rejected" };
    }

    // Min time check: submission faster than 2.5s is automated
    if (renderedAt && Date.now() - renderedAt < 2500) {
      return {
        success: false,
        error: "Submission rejected: please take a moment before submitting.",
      };
    }

    await createInquiry({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: company?.trim() || null,
      budget: budget?.trim() || null,
      message: message.trim(),
    });

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit inquiry";
    return { success: false, error: message };
  }
}
