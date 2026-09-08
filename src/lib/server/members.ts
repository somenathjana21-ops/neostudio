import "server-only";
import { supabaseAdmin } from "./supabase";

export interface MemberAuthLookup {
  id: string;
  team_id: string;
  display_name: string;
  role: "admin" | "member";
  code_hash: string;
  is_active: boolean;
  last_login_at: string | null;
}

export interface MemberSummary {
  id: string;
  team_id: string;
  display_name: string;
  role: "admin" | "member";
  code_prefix: string;
  avatar_url: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export async function getMemberByPrefix(codePrefix: string): Promise<MemberAuthLookup | null> {
  const { data, error } = await supabaseAdmin
    .from("members")
    .select("id, team_id, display_name, role, code_hash, is_active, last_login_at")
    .eq("code_prefix", codePrefix)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to lookup member by prefix: ${error.message}`);
  }

  return data;
}

export async function getMemberById(id: string) {
  const { data, error } = await supabaseAdmin
    .from("members")
    .select("id, team_id, display_name, role, code_prefix, avatar_url, is_active, last_login_at, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to lookup member by id: ${error.message}`);
  }

  return data;
}

export async function listMembersAdmin(teamId: string): Promise<MemberSummary[]> {
  const { data, error } = await supabaseAdmin
    .from("members")
    .select("id, team_id, display_name, role, code_prefix, avatar_url, is_active, last_login_at, created_at")
    .eq("team_id", teamId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to list members: ${error.message}`);
  }

  return data || [];
}

export async function createMemberRow({
  teamId,
  displayName,
  role,
  codePrefix,
  codeHash,
  createdBy,
}: {
  teamId: string;
  displayName: string;
  role: "admin" | "member";
  codePrefix: string;
  codeHash: string;
  createdBy?: string | null;
}): Promise<MemberSummary> {
  const { data, error } = await supabaseAdmin
    .from("members")
    .insert({
      team_id: teamId,
      display_name: displayName,
      role,
      code_prefix: codePrefix,
      code_hash: codeHash,
      created_by: createdBy ?? null,
    })
    .select("id, team_id, display_name, role, code_prefix, avatar_url, is_active, last_login_at, created_at")
    .single();

  if (error) {
    const err = new Error(`Failed to create member row: ${error.message}`);
    (err as unknown as { code?: string }).code = error.code;
    throw err;
  }

  return data;
}

export async function updateMemberRole(memberId: string, role: "admin" | "member"): Promise<void> {
  const { error } = await supabaseAdmin
    .from("members")
    .update({ role })
    .eq("id", memberId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function setMemberActive(memberId: string, isActive: boolean): Promise<void> {
  const { error } = await supabaseAdmin
    .from("members")
    .update({ is_active: isActive })
    .eq("id", memberId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateMemberCode(
  memberId: string,
  newCodePrefix: string,
  newCodeHash: string
): Promise<void> {
  const { error } = await supabaseAdmin
    .from("members")
    .update({
      code_prefix: newCodePrefix,
      code_hash: newCodeHash,
    })
    .eq("id", memberId);

  if (error) {
    const err = new Error(`Failed to update member code: ${error.message}`);
    (err as unknown as { code?: string }).code = error.code;
    throw err;
  }
}

export async function updateLastLogin(memberId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("members")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", memberId);

  if (error) {
    throw new Error(`Failed to update last login: ${error.message}`);
  }
}

export async function updateMemberAvatar(memberId: string, avatarUrl: string | null): Promise<void> {
  const { error } = await supabaseAdmin
    .from("members")
    .update({ avatar_url: avatarUrl })
    .eq("id", memberId);

  if (error) {
    throw new Error(`Failed to update member avatar: ${error.message}`);
  }
}

