"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { requireMember, requireAdmin, isRedirectError } from "@/lib/server/auth";
import { clientSchema, clientDeleteConfirmSchema } from "@/lib/shared/schemas";
import {
  createClient,
  updateClient,
  archiveClient,
  hardDeleteClient,
  getClientById,
  type ClientRow,
} from "@/lib/server/clients";
import { recordAuditLog } from "@/lib/server/auditLog";

export type ActionResponse<T> = { ok: true; data: T } | { ok: false; error: string };

export async function createClientAction(
  formData: unknown
): Promise<ActionResponse<ClientRow>> {
  try {
    const member = await requireMember();
    const parsed = clientSchema.safeParse(formData);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid client details" };
    }
    const validated = parsed.data;

    const client = await createClient({
      team_id: member.teamId,
      name: validated.name,
      company: validated.company ?? null,
      contact_email: validated.contactEmail || null,
      status: validated.status,
      accent_color: validated.accentColor,
      notes: validated.notes ?? null,
      created_by: member.id,
    });

    await recordAuditLog({
      memberId: member.id,
      action: "client.create",
      entity: "clients",
      entityId: client.id,
      meta: { name: client.name, company: client.company },
    });

    revalidatePath("/panel");
    revalidatePath("/panel/clients");

    return { ok: true, data: client };
  } catch (err: unknown) {
    if (isRedirectError(err)) throw err;
    const msg = err instanceof Error ? err.message : "Failed to create client";
    return { ok: false, error: msg };
  }
}

export async function updateClientAction(
  clientId: string,
  formData: unknown
): Promise<ActionResponse<ClientRow>> {
  try {
    const member = await requireMember();
    const existing = await getClientById(clientId);
    if (!existing || existing.team_id !== member.teamId) {
      return { ok: false, error: "Client workspace not found" };
    }

    const parsed = clientSchema.safeParse(formData);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid client details" };
    }
    const validated = parsed.data;

    const client = await updateClient(clientId, {
      name: validated.name,
      company: validated.company ?? null,
      contact_email: validated.contactEmail || null,
      status: validated.status,
      accent_color: validated.accentColor,
      notes: validated.notes ?? null,
    });

    await recordAuditLog({
      memberId: member.id,
      action: "client.update",
      entity: "clients",
      entityId: client.id,
      meta: { name: client.name, status: client.status },
    });

    revalidatePath("/panel");
    revalidatePath("/panel/clients");
    revalidatePath(`/panel/clients/${clientId}`);

    return { ok: true, data: client };
  } catch (err: unknown) {
    if (isRedirectError(err)) throw err;
    const msg = err instanceof Error ? err.message : "Failed to update client";
    return { ok: false, error: msg };
  }
}

export async function archiveClientAction(
  clientId: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();
    const existing = await getClientById(clientId);
    if (!existing || existing.team_id !== member.teamId) {
      return { ok: false, error: "Client workspace not found" };
    }

    await archiveClient(clientId);

    await recordAuditLog({
      memberId: member.id,
      action: "client.archive",
      entity: "clients",
      entityId: clientId,
    });

    revalidatePath("/panel");
    revalidatePath("/panel/clients");
    revalidatePath(`/panel/clients/${clientId}`);

    return { ok: true, data: undefined };
  } catch (err: unknown) {
    if (isRedirectError(err)) throw err;
    const msg = err instanceof Error ? err.message : "Failed to archive client";
    return { ok: false, error: msg };
  }
}

export async function hardDeleteClientAction(
  clientId: string,
  confirmName: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireAdmin();

    const client = await getClientById(clientId);
    if (!client || client.team_id !== member.teamId) {
      return { ok: false, error: "Client not found" };
    }

    const parsed = clientDeleteConfirmSchema.safeParse({
      clientId,
      confirmName,
    });
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid confirmation data" };
    }

    if (parsed.data.confirmName.trim().toLowerCase() !== client.name.trim().toLowerCase()) {
      return { ok: false, error: "Typed client name does not match exact client name." };
    }

    await hardDeleteClient(clientId);

    await recordAuditLog({
      memberId: member.id,
      action: "client.hard_delete",
      entity: "clients",
      entityId: clientId,
      meta: { name: client.name },
    });

    revalidatePath("/panel");
    revalidatePath("/panel/clients");

    return { ok: true, data: undefined };
  } catch (err: unknown) {
    if (isRedirectError(err)) throw err;
    const msg = err instanceof Error ? err.message : "Failed to delete client";
    return { ok: false, error: msg };
  }
}
