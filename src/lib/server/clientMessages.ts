import "server-only";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";

export type MessageRow = Database["public"]["Tables"]["client_messages"]["Row"];
export type MessageInsert = Database["public"]["Tables"]["client_messages"]["Insert"];

export interface EnrichedClientMessage {
  id: string;
  client_id: string;
  member_id: string;
  member_name: string;
  member_avatar: string | null;
  kind: "text" | "image" | "file" | "link";
  body: string | null;
  attachment_path: string | null;
  attachment_name: string | null;
  attachment_mime: string | null;
  attachment_size: number | null;
  is_pinned: boolean;
  created_at: string;
  edited_at: string | null;
  deleted_at: string | null;
}

export async function listClientMessages(
  clientId: string,
  sinceId?: string
): Promise<EnrichedClientMessage[]> {
  let query = supabaseAdmin
    .from("client_messages")
    .select(`
      id,
      client_id,
      member_id,
      kind,
      body,
      attachment_path,
      attachment_name,
      attachment_mime,
      attachment_size,
      is_pinned,
      created_at,
      edited_at,
      deleted_at,
      members!inner(display_name, avatar_url)
    `)
    .eq("client_id", clientId)
    .order("created_at", { ascending: true });

  if (sinceId) {
    // If polling for newer or modified messages, find the creation date of sinceId first
    const { data: baseMsg } = await supabaseAdmin
      .from("client_messages")
      .select("created_at")
      .eq("id", sinceId)
      .maybeSingle();

    if (baseMsg?.created_at) {
      query = query.or(
        `created_at.gt.${baseMsg.created_at},edited_at.gt.${baseMsg.created_at},deleted_at.gt.${baseMsg.created_at}`
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to list client messages: ${error.message}`);
  }

  return (data || []).map((row) => {
    const memberObj = Array.isArray(row.members) ? row.members[0] : row.members;
    return {
      id: row.id,
      client_id: row.client_id,
      member_id: row.member_id,
      member_name: memberObj?.display_name ?? "Member",
      member_avatar: memberObj?.avatar_url ?? null,
      kind: row.kind,
      body: row.body,
      attachment_path: row.attachment_path,
      attachment_name: row.attachment_name,
      attachment_mime: row.attachment_mime,
      attachment_size: row.attachment_size,
      is_pinned: row.is_pinned,
      created_at: row.created_at,
      edited_at: row.edited_at,
      deleted_at: row.deleted_at,
    };
  });
}

export async function listPinnedMessages(clientId: string): Promise<EnrichedClientMessage[]> {
  const { data, error } = await supabaseAdmin
    .from("client_messages")
    .select(`
      id,
      client_id,
      member_id,
      kind,
      body,
      attachment_path,
      attachment_name,
      attachment_mime,
      attachment_size,
      is_pinned,
      created_at,
      edited_at,
      deleted_at,
      members!inner(display_name, avatar_url)
    `)
    .eq("client_id", clientId)
    .eq("is_pinned", true)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list pinned messages: ${error.message}`);
  }

  return (data || []).map((row) => {
    const memberObj = Array.isArray(row.members) ? row.members[0] : row.members;
    return {
      id: row.id,
      client_id: row.client_id,
      member_id: row.member_id,
      member_name: memberObj?.display_name ?? "Member",
      member_avatar: memberObj?.avatar_url ?? null,
      kind: row.kind,
      body: row.body,
      attachment_path: row.attachment_path,
      attachment_name: row.attachment_name,
      attachment_mime: row.attachment_mime,
      attachment_size: row.attachment_size,
      is_pinned: row.is_pinned,
      created_at: row.created_at,
      edited_at: row.edited_at,
      deleted_at: row.deleted_at,
    };
  });
}

export async function createClientMessage(msg: MessageInsert): Promise<MessageRow> {
  const { data, error } = await supabaseAdmin
    .from("client_messages")
    .insert(msg)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create client message: ${error.message}`);
  }

  return data;
}

export async function editClientMessage(
  messageId: string,
  memberId: string,
  newBody: string
): Promise<MessageRow> {
  // Check that message belongs to member and is within 15 minutes
  const { data: existing, error: findError } = await supabaseAdmin
    .from("client_messages")
    .select("id, member_id, created_at, deleted_at")
    .eq("id", messageId)
    .maybeSingle();

  if (findError || !existing) {
    throw new Error("Message not found");
  }

  if (existing.member_id !== memberId) {
    throw new Error("You can only edit your own messages");
  }

  if (existing.deleted_at) {
    throw new Error("Cannot edit a deleted message");
  }

  const ageMs = Date.now() - new Date(existing.created_at).getTime();
  if (ageMs > 15 * 60 * 1000) {
    throw new Error("Messages can only be edited within 15 minutes of sending");
  }

  const { data, error } = await supabaseAdmin
    .from("client_messages")
    .update({
      body: newBody,
      edited_at: new Date().toISOString(),
    })
    .eq("id", messageId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update message: ${error.message}`);
  }

  return data;
}

export async function togglePinMessage(messageId: string, isPinned: boolean): Promise<void> {
  const { error } = await supabaseAdmin
    .from("client_messages")
    .update({ is_pinned: isPinned })
    .eq("id", messageId);

  if (error) {
    throw new Error(`Failed to update pin status: ${error.message}`);
  }
}

export async function softDeleteMessage(messageId: string, memberId: string): Promise<void> {
  // Verify author
  const { data: existing, error: findError } = await supabaseAdmin
    .from("client_messages")
    .select("id, member_id, deleted_at")
    .eq("id", messageId)
    .maybeSingle();

  if (findError || !existing) {
    throw new Error("Message not found");
  }

  if (existing.member_id !== memberId) {
    throw new Error("You can only delete your own messages");
  }

  const { error } = await supabaseAdmin
    .from("client_messages")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", messageId);

  if (error) {
    throw new Error(`Failed to delete message: ${error.message}`);
  }
}

export async function getClientMessageById(messageId: string): Promise<MessageRow | null> {
  const { data, error } = await supabaseAdmin
    .from("client_messages")
    .select("id, client_id, member_id, kind, body, attachment_path, attachment_name, attachment_mime, attachment_size, is_pinned, created_at, edited_at, deleted_at")
    .eq("id", messageId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get client message: ${error.message}`);
  }

  return data;
}
