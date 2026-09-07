"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/server/auth";
import { updateSiteContent } from "@/lib/server/siteContent";
import {
  DEFAULT_SITE_CONTENT,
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

    await updateSiteContent(key, value, member.id);

    await recordAuditLog({
      memberId: member.id,
      action: "update_site_content",
      entity: "site_content",
      entityId: key,
      meta: { key },
    });

    revalidatePath("/panel/content");
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/team");
    revalidatePath("/contact");

    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update content";
    return { ok: false, error: message };
  }
}

export async function resetSiteContentAction<K extends ContentKey>(
  key: K
): Promise<ActionResponse<(typeof DEFAULT_SITE_CONTENT)[K]>> {
  try {
    const member = await requireMember();

    const defaultValue = DEFAULT_SITE_CONTENT[key];
    await updateSiteContent(key, defaultValue, member.id);

    await recordAuditLog({
      memberId: member.id,
      action: "reset_site_content",
      entity: "site_content",
      entityId: key,
      meta: { key, reset_to_default: true },
    });

    revalidatePath("/panel/content");
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/team");
    revalidatePath("/contact");

    return { ok: true, data: defaultValue };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to reset content";
    return { ok: false, error: message };
  }
}
