"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { requireMember, isRedirectError } from "@/lib/server/auth";
import { uploadVaultFile, getVaultSignedUrl } from "@/lib/server/storage";
import {
  createClientMessage,
  editClientMessage,
  softDeleteMessage,
  togglePinMessage,
  getClientMessageById,
  type EnrichedClientMessage,
} from "@/lib/server/clientMessages";
import { getClientById } from "@/lib/server/clients";
import { recordAuditLog } from "@/lib/server/auditLog";

export type ActionResponse<T> = { ok: true; data: T } | { ok: false; error: string };

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export async function sendVaultMessageAction(
  formData: FormData
): Promise<ActionResponse<EnrichedClientMessage>> {
  try {
    const member = await requireMember();

    const clientId = formData.get("clientId") as string | null;
    if (!clientId) {
      return { ok: false, error: "Missing client ID" };
    }

    const client = await getClientById(clientId);
    if (!client || client.team_id !== member.teamId) {
      return { ok: false, error: "Client workspace not found" };
    }

    const bodyRaw = formData.get("body") as string | null;
    const body = bodyRaw?.trim() || "";
    const file = formData.get("file") as File | null;

    const hasFile = file && file.size > 0 && typeof file.name === "string" && file.name.length > 0;

    if (!body && !hasFile) {
      return { ok: false, error: "Message cannot be empty." };
    }

    let attachmentPath: string | null = null;
    let attachmentName: string | null = null;
    let attachmentMime: string | null = null;
    let attachmentSize: number | null = null;
    let kind: "text" | "image" | "file" | "link" = "text";

    if (hasFile && file) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      const allowedImageExtensions = ["jpg", "jpeg", "png", "webp", "avif", "gif"];
      const allowedImageMimes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
      const isImage = file.type.startsWith("image/") || allowedImageExtensions.includes(ext);

      if (isImage) {
        if (!allowedImageExtensions.includes(ext) || !allowedImageMimes.includes(file.type)) {
          return {
            ok: false,
            error: `Image format rejected: extension .${ext} does not match MIME ${file.type}.`,
          };
        }
      }

      const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_FILE_SIZE;

      if (file.size > maxSize) {
        return {
          ok: false,
          error: isImage
            ? "Image exceeds 10MB limit."
            : "File exceeds 25MB limit.",
        };
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploaded = await uploadVaultFile(
        clientId,
        buffer,
        file.name,
        file.type || "application/octet-stream"
      );

      attachmentPath = uploaded.path;
      attachmentName = uploaded.originalName;
      attachmentMime = uploaded.mimeType;
      attachmentSize = uploaded.sizeBytes;
      kind = isImage ? "image" : "file";
    } else if (body) {
      const isUrl = /^(https?:\/\/[^\s]+)$/i.test(body);
      if (isUrl) {
        kind = "link";
      } else {
        kind = "text";
      }
    }

    const inserted = await createClientMessage({
      client_id: clientId,
      member_id: member.id,
      kind,
      body: body || null,
      attachment_path: attachmentPath,
      attachment_name: attachmentName,
      attachment_mime: attachmentMime,
      attachment_size: attachmentSize,
      is_pinned: false,
    });

    await recordAuditLog({
      memberId: member.id,
      action: "send_vault_message",
      entity: "client_messages",
      entityId: inserted.id,
      meta: {
        client_id: clientId,
        kind,
        has_attachment: !!attachmentPath,
      },
    });

    revalidatePath(`/panel/clients/${clientId}`);

    const enriched: EnrichedClientMessage = {
      id: inserted.id,
      client_id: inserted.client_id,
      member_id: inserted.member_id,
      member_name: member.displayName,
      member_avatar: null,
      kind: inserted.kind,
      body: inserted.body,
      attachment_path: inserted.attachment_path,
      attachment_name: inserted.attachment_name,
      attachment_mime: inserted.attachment_mime,
      attachment_size: inserted.attachment_size,
      is_pinned: inserted.is_pinned,
      created_at: inserted.created_at,
      edited_at: inserted.edited_at,
      deleted_at: inserted.deleted_at,
    };

    return { ok: true, data: enriched };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to send message";
    return { ok: false, error: message };
  }
}

export async function editVaultMessageAction(
  messageId: string,
  clientId: string,
  newBody: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const client = await getClientById(clientId);
    if (!client || client.team_id !== member.teamId) {
      return { ok: false, error: "Client workspace not found" };
    }

    if (!newBody.trim()) {
      return { ok: false, error: "Message body cannot be empty." };
    }

    await editClientMessage(messageId, member.id, newBody.trim());

    await recordAuditLog({
      memberId: member.id,
      action: "edit_vault_message",
      entity: "client_messages",
      entityId: messageId,
      meta: { client_id: clientId },
    });

    revalidatePath(`/panel/clients/${clientId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to edit message";
    return { ok: false, error: message };
  }
}

export async function deleteVaultMessageAction(
  messageId: string,
  clientId: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const client = await getClientById(clientId);
    if (!client || client.team_id !== member.teamId) {
      return { ok: false, error: "Client workspace not found" };
    }

    await softDeleteMessage(messageId, member.id);

    await recordAuditLog({
      memberId: member.id,
      action: "delete_vault_message",
      entity: "client_messages",
      entityId: messageId,
      meta: { client_id: clientId },
    });

    revalidatePath(`/panel/clients/${clientId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to delete message";
    return { ok: false, error: message };
  }
}

export async function togglePinMessageAction(
  messageId: string,
  clientId: string,
  isPinned: boolean
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const client = await getClientById(clientId);
    if (!client || client.team_id !== member.teamId) {
      return { ok: false, error: "Client workspace not found" };
    }

    await togglePinMessage(messageId, isPinned);

    await recordAuditLog({
      memberId: member.id,
      action: isPinned ? "pin_vault_message" : "unpin_vault_message",
      entity: "client_messages",
      entityId: messageId,
      meta: { client_id: clientId },
    });

    revalidatePath(`/panel/clients/${clientId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to toggle pin status";
    return { ok: false, error: message };
  }
}

export async function getSignedVaultUrlAction(
  messageId: string
): Promise<ActionResponse<string>> {
  try {
    const member = await requireMember();

    const msg = await getClientMessageById(messageId);
    if (!msg || !msg.attachment_path) {
      return { ok: false, error: "Attachment not found." };
    }

    if (msg.deleted_at) {
      return { ok: false, error: "Message has been deleted." };
    }

    const client = await getClientById(msg.client_id);
    if (!client || client.team_id !== member.teamId) {
      return { ok: false, error: "Unauthorized access to attachment." };
    }

    // Mint URL with 60-second TTL
    const signedUrl = await getVaultSignedUrl(msg.attachment_path, 60);

    return { ok: true, data: signedUrl };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to create download link";
    return { ok: false, error: message };
  }
}
