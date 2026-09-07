import "server-only";
import { supabaseAdmin } from "./supabase";
import type { Json } from "@/lib/shared/database.types";

export interface AuditEntry {
  id: number;
  member_id: string | null;
  member_name?: string;
  action: string;
  entity: string | null;
  entity_id: string | null;
  meta: Json;
  created_at: string;
}

export async function recordAuditLog({
  memberId,
  action,
  entity,
  entityId,
  meta = {},
}: {
  memberId?: string | null;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  meta?: Record<string, Json>;
}): Promise<void> {
  // Ensure sensitive tokens are stripped if ever passed accidentally
  const sanitizedMeta = { ...meta };
  delete sanitizedMeta.code;
  delete sanitizedMeta.secret;
  delete sanitizedMeta.token;
  delete sanitizedMeta.signedUrl;

  const { error } = await supabaseAdmin.from("audit_log").insert({
    member_id: memberId ?? null,
    action,
    entity: entity ?? null,
    entity_id: entityId ?? null,
    meta: sanitizedMeta as Json,
  });

  if (error) {
    // Non-fatal warning so audit failures don't crash primary user action, but report to server console
    console.error("Failed to write to audit_log:", error.message);
  }
}

export async function listRecentAuditLogs(limit = 20): Promise<AuditEntry[]> {
  const { data, error } = await supabaseAdmin
    .from("audit_log")
    .select(`
      id,
      member_id,
      action,
      entity,
      entity_id,
      meta,
      created_at,
      members(display_name)
    `)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to list audit log: ${error.message}`);
  }

  return (data || []).map((row) => {
    const memberObj = Array.isArray(row.members) ? row.members[0] : row.members;
    return {
      id: row.id,
      member_id: row.member_id,
      member_name: memberObj?.display_name ?? undefined,
      action: row.action,
      entity: row.entity,
      entity_id: row.entity_id,
      meta: row.meta,
      created_at: row.created_at,
    };
  });
}
