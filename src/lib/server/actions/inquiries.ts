"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { inquirySchema } from "@/lib/shared/schemas";
import { createInquiry, convertInquiryToClient } from "@/lib/server/inquiries";
import { requireMember, isRedirectError } from "@/lib/server/auth";
import { recordAuditLog } from "@/lib/server/auditLog";

export interface SubmitInquiryResult {
  success: boolean;
  error?: string;
}

export type ActionResponse<T> = { ok: true; data: T } | { ok: false; error: string };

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

    // Min time check: submission faster than 2.5s is automated.
    // Ensure elapsed is positive so slight client clock drift ahead of server does not block users.
    if (typeof renderedAt === "number") {
      const elapsed = Date.now() - renderedAt;
      if (elapsed >= 0 && elapsed < 2500) {
        return {
          success: false,
          error: "Submission rejected: please take a moment before submitting.",
        };
      }
    }

    await createInquiry({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: company?.trim() || null,
      budget: budget?.trim() || null,
      message: message.trim(),
    });

    revalidatePath("/panel");
    revalidatePath("/panel/inquiries");

    return { success: true };
  } catch (err: unknown) {
    console.error("submitInquiryAction error:", err);
    return { success: false, error: "Failed to submit inquiry. Please try again." };
  }
}

export async function convertInquiryAction(
  inquiryId: string
): Promise<ActionResponse<{ clientId: string }>> {
  try {
    const member = await requireMember();
    if (!inquiryId || typeof inquiryId !== "string") {
      return { ok: false, error: "Invalid inquiry ID." };
    }

    const newClient = await convertInquiryToClient(
      inquiryId,
      member.teamId,
      member.id
    );

    await recordAuditLog({
      memberId: member.id,
      action: "client.create",
      entity: "clients",
      entityId: newClient.id,
      meta: {
        name: newClient.name,
        company: newClient.company,
        convertedFromInquiry: inquiryId,
      },
    });

    revalidatePath("/panel");
    revalidatePath("/panel/clients");
    revalidatePath("/panel/inquiries");

    return { ok: true, data: { clientId: newClient.id } };
  } catch (err: unknown) {
    if (isRedirectError(err)) throw err;
    const msg = err instanceof Error ? err.message : "Failed to convert inquiry";
    return { ok: false, error: msg };
  }
}
