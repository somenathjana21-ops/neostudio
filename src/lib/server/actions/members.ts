"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { requireAdmin, generateAccessCode, hashSecret } from "@/lib/server/auth";
import {
  createMemberRow,
  updateMemberCode,
  setMemberActive,
  updateMemberRole,
  type MemberSummary,
} from "@/lib/server/members";
import { recordAuditLog } from "@/lib/server/auditLog";
import {
  createMemberSchema,
  updateMemberRoleSchema,
  setMemberActiveSchema,
  regenerateCodeSchema,
} from "@/lib/shared/schemas";

export type ActionResponse<T> = { ok: true; data: T } | { ok: false; error: string };

export interface GeneratedCodeResult {
  member: MemberSummary;
  fullCode: string;
}

export async function createMemberAction(
  formData: FormData
): Promise<ActionResponse<GeneratedCodeResult>> {
  try {
    const admin = await requireAdmin();

    const rawRole = formData.get("role") === "admin" ? "admin" : "member";
    const rawData = {
      displayName: formData.get("displayName"),
      role: rawRole,
    };

    const parsed = createMemberSchema.safeParse(rawData);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Invalid input";
      return { ok: false, error: msg };
    }

    const { prefix, secret, fullCode } = generateAccessCode();
    const codeHash = await hashSecret(secret);

    const newMember = await createMemberRow({
      teamId: admin.teamId,
      displayName: parsed.data.displayName,
      role: parsed.data.role,
      codePrefix: prefix,
      codeHash,
      createdBy: admin.id,
    });

    await recordAuditLog({
      memberId: admin.id,
      action: "generate_member_code",
      entity: "members",
      entityId: newMember.id,
      meta: {
        display_name: newMember.display_name,
        role: newMember.role,
        code_prefix: prefix,
      },
    });

    revalidatePath("/panel/team");
    return { ok: true, data: { member: newMember, fullCode } };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create member";
    return { ok: false, error: message };
  }
}

export async function regenerateMemberCodeAction(
  targetMemberId: string
): Promise<ActionResponse<{ fullCode: string }>> {
  try {
    const admin = await requireAdmin();

    const parsed = regenerateCodeSchema.safeParse({ memberId: targetMemberId });
    if (!parsed.success) {
      return { ok: false, error: "Invalid member ID" };
    }

    const { prefix, secret, fullCode } = generateAccessCode();
    const codeHash = await hashSecret(secret);

    await updateMemberCode(targetMemberId, prefix, codeHash);

    await recordAuditLog({
      memberId: admin.id,
      action: "regenerate_member_code",
      entity: "members",
      entityId: targetMemberId,
      meta: {
        new_code_prefix: prefix,
      },
    });

    revalidatePath("/panel/team");
    return { ok: true, data: { fullCode } };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to regenerate access code";
    return { ok: false, error: message };
  }
}

export async function toggleMemberActiveAction(
  targetMemberId: string,
  isActive: boolean
): Promise<ActionResponse<void>> {
  try {
    const admin = await requireAdmin();

    const parsed = setMemberActiveSchema.safeParse({
      memberId: targetMemberId,
      isActive,
    });
    if (!parsed.success) {
      return { ok: false, error: "Invalid parameters" };
    }

    try {
      await setMemberActive(targetMemberId, isActive);
    } catch (dbErr) {
      const errMsg = dbErr instanceof Error ? dbErr.message : "Database error";
      return { ok: false, error: errMsg };
    }

    await recordAuditLog({
      memberId: admin.id,
      action: isActive ? "activate_member" : "deactivate_member",
      entity: "members",
      entityId: targetMemberId,
      meta: { is_active: isActive },
    });

    revalidatePath("/panel/team");
    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update member status";
    return { ok: false, error: message };
  }
}

export async function changeMemberRoleAction(
  targetMemberId: string,
  newRole: "admin" | "member"
): Promise<ActionResponse<void>> {
  try {
    const admin = await requireAdmin();

    const parsed = updateMemberRoleSchema.safeParse({
      memberId: targetMemberId,
      role: newRole,
    });
    if (!parsed.success) {
      return { ok: false, error: "Invalid role specified" };
    }

    try {
      await updateMemberRole(targetMemberId, newRole);
    } catch (dbErr) {
      const errMsg = dbErr instanceof Error ? dbErr.message : "Database error";
      return { ok: false, error: errMsg };
    }

    await recordAuditLog({
      memberId: admin.id,
      action: newRole === "admin" ? "promote_member" : "demote_member",
      entity: "members",
      entityId: targetMemberId,
      meta: { new_role: newRole },
    });

    revalidatePath("/panel/team");
    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to change member role";
    return { ok: false, error: message };
  }
}
