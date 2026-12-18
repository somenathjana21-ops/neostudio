"use server";

import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { requireMember, isRedirectError } from "@/lib/server/auth";
import { updateSiteContent } from "@/lib/server/siteContent";
import {
  DEFAULT_SITE_CONTENT,
  CONTENT_SCHEMAS,
  type ContentKey,
} from "@/lib/shared/content";
import { recordAuditLog } from "@/lib/server/auditLog";

export type ActionResponse<T> = { ok: true; data: T } | { ok: false; error: string };

export async function updateSiteContentAction<K extends ContentKey>(
  key: K,
  value: unknown
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const schema = CONTENT_SCHEMAS[key];
    if (!schema) {
      return { ok: false, error: "Invalid content key specified." };
    }

    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid content format." };
    }

    await updateSiteContent(key, parsed.data, member.id);

    await recordAuditLog({
      memberId: member.id,
      action: "update_site_content",
      entity: "site_content",
      entityId: key,
      meta: { key },
    });

    updateTag("site-content");
    revalidatePath("/panel/content");
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/team");
    revalidatePath("/contact");
    revalidatePath("/testimonials");

    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to update content";
    return { ok: false, error: message };
  }
}

export async function resetSiteContentAction<K extends ContentKey>(
  key: K
): Promise<ActionResponse<(typeof DEFAULT_SITE_CONTENT)[K]>> {
  try {
    const member = await requireMember();

    if (!(key in DEFAULT_SITE_CONTENT)) {
      return { ok: false, error: "Invalid content key specified." };
    }

    const defaultValue = DEFAULT_SITE_CONTENT[key];
    await updateSiteContent(key, defaultValue, member.id);

    await recordAuditLog({
      memberId: member.id,
      action: "reset_site_content",
      entity: "site_content",
      entityId: key,
      meta: { key, reset_to_default: true },
    });

    updateTag("site-content");
    revalidatePath("/panel/content");
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/team");
    revalidatePath("/contact");
    revalidatePath("/testimonials");

    return { ok: true, data: defaultValue };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to reset content";
    return { ok: false, error: message };
  }
}
