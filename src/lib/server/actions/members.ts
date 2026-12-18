"use server";

import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin, requireMember, generateAccessCode, hashSecret, isRedirectError } from "@/lib/server/auth";
import {
  createMemberRow,
  updateMemberCode,
  setMemberActive,
  updateMemberRole,
  getMemberById,
  updateMemberAvatar,
  type MemberSummary,
} from "@/lib/server/members";
import { upsertMemberProfile } from "@/lib/server/memberProfiles";
import { recordAuditLog } from "@/lib/server/auditLog";
import {
  createMemberSchema,
  updateMemberRoleSchema,
  setMemberActiveSchema,
  regenerateCodeSchema,
  updateMemberProfileSchema,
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

    // Attempt code creation up to 5 times if prefix collides (Postgres 23505)
    let newMember: MemberSummary | null = null;
    let fullCode = "";
    let lastErr: unknown;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const generated = generateAccessCode();
        const codeHash = await hashSecret(generated.secret);

        newMember = await createMemberRow({
          teamId: admin.teamId,
          displayName: parsed.data.displayName,
          role: parsed.data.role,
          codePrefix: generated.prefix,
          codeHash,
          createdBy: admin.id,
        });

        fullCode = generated.fullCode;
        break;
      } catch (err: unknown) {
        const pgErr = err as { code?: string; message?: string };
        if (pgErr?.code === "23505" || pgErr?.message?.includes("members_code_prefix_key")) {
          lastErr = err;
          continue;
        }
        throw err;
      }
    }

    if (!newMember) {
      throw lastErr || new Error("Failed to generate unique member code prefix after 5 attempts");
    }

    await recordAuditLog({
      memberId: admin.id,
      action: "generate_member_code",
      entity: "members",
      entityId: newMember.id,
      meta: {
        display_name: newMember.display_name,
        role: newMember.role,
        code_prefix: newMember.code_prefix,
      },
    });

    revalidatePath("/panel/team");
    return { ok: true, data: { member: newMember, fullCode } };
  } catch (err) {
    if (isRedirectError(err)) throw err;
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

    const existing = await getMemberById(targetMemberId);
    if (!existing || existing.team_id !== admin.teamId) {
      return { ok: false, error: "Member not found" };
    }

    // Retry code generation up to 5 times on prefix collision
    let fullCode = "";
    let finalPrefix = "";
    let lastErr: unknown;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const generated = generateAccessCode();
        const codeHash = await hashSecret(generated.secret);

        await updateMemberCode(targetMemberId, generated.prefix, codeHash);
        fullCode = generated.fullCode;
        finalPrefix = generated.prefix;
        break;
      } catch (err: unknown) {
        const pgErr = err as { code?: string; message?: string };
        if (pgErr?.code === "23505" || pgErr?.message?.includes("members_code_prefix_key")) {
          lastErr = err;
          continue;
        }
        throw err;
      }
    }

    if (!fullCode) {
      throw lastErr || new Error("Failed to regenerate unique code prefix after 5 attempts");
    }

    await recordAuditLog({
      memberId: admin.id,
      action: "regenerate_member_code",
      entity: "members",
      entityId: targetMemberId,
      meta: {
        new_code_prefix: finalPrefix,
      },
    });

    revalidatePath("/panel/team");
    return { ok: true, data: { fullCode } };
  } catch (err) {
    if (isRedirectError(err)) throw err;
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

    const existing = await getMemberById(targetMemberId);
    if (!existing || existing.team_id !== admin.teamId) {
      return { ok: false, error: "Member not found" };
    }

    if (!isActive && targetMemberId === admin.id) {
      return { ok: false, error: "You cannot deactivate your own account." };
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

    updateTag("team-profiles");
    revalidatePath("/panel/team");
    revalidatePath("/team");
    revalidatePath("/");
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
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

    const existing = await getMemberById(targetMemberId);
    if (!existing || existing.team_id !== admin.teamId) {
      return { ok: false, error: "Member not found" };
    }

    if (newRole === "member" && targetMemberId === admin.id) {
      return { ok: false, error: "You cannot demote yourself from admin." };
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
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to change member role";
    return { ok: false, error: message };
  }
}

export async function updateMemberProfileAction(
  targetMemberId: string,
  profileData: unknown
): Promise<ActionResponse<void>> {
  try {
    const caller = await requireMember();

    // Ownership check: members edit their own; admins edit anyone's
    if (caller.role !== "admin" && caller.id !== targetMemberId) {
      return { ok: false, error: "Unauthorized: you may only edit your own profile." };
    }

    // Multi-tenant check: target member must belong to caller's team
    const targetMember = await getMemberById(targetMemberId);
    if (!targetMember || targetMember.team_id !== caller.teamId) {
      return { ok: false, error: "Member not found" };
    }

    const parsed = updateMemberProfileSchema.safeParse(profileData);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Invalid profile data";
      return { ok: false, error: msg };
    }

    const {
      headline,
      bio,
      skills,
      avatarUrl,
      socials,
      isPublic,
      sortOrder,
    } = parsed.data;

    await upsertMemberProfile(targetMemberId, {
      headline: headline || null,
      bio: bio || null,
      skills: skills || [],
      avatar_url: avatarUrl || null,
      socials: socials || {},
      is_public: isPublic,
      sort_order: sortOrder,
    });

    if (avatarUrl !== undefined) {
      await updateMemberAvatar(targetMemberId, avatarUrl || null);
    }

    await recordAuditLog({
      memberId: caller.id,
      action: "update_member_profile",
      entity: "member_profiles",
      entityId: targetMemberId,
      meta: {
        target_member_id: targetMemberId,
        is_public: isPublic,
      },
    });

    updateTag("team-profiles");
    revalidatePath("/team");
    revalidatePath("/");
    revalidatePath("/panel/team");
    revalidatePath("/panel/profile");
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to update profile";
    return { ok: false, error: message };
  }
}

