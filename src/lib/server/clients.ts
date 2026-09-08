import "server-only";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";

export type ClientRow = Database["public"]["Tables"]["clients"]["Row"];
export type ClientInsert = Database["public"]["Tables"]["clients"]["Insert"];
export type ClientUpdate = Database["public"]["Tables"]["clients"]["Update"];

export async function listClients(
  teamId: string,
  statusFilter?: string,
  searchQuery?: string
): Promise<ClientRow[]> {
  let query = supabaseAdmin
    .from("clients")
    .select("id, team_id, name, company, contact_email, status, accent_color, notes, created_by, created_at, updated_at")
    .eq("team_id", teamId)
    .order("updated_at", { ascending: false });

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter as ClientRow["status"]);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim();
    query = query.or(`name.ilike.%${q}%,company.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to list clients: ${error.message}`);
  }

  return data || [];
}

export async function getClientById(clientId: string): Promise<ClientRow | null> {
  const { data, error } = await supabaseAdmin
    .from("clients")
    .select("id, team_id, name, company, contact_email, status, accent_color, notes, created_by, created_at, updated_at")
    .eq("id", clientId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get client: ${error.message}`);
  }

  return data;
}

export async function createClient(clientData: ClientInsert): Promise<ClientRow> {
  const { data, error } = await supabaseAdmin
    .from("clients")
    .insert(clientData)
    .select("id, team_id, name, company, contact_email, status, accent_color, notes, created_by, created_at, updated_at")
    .single();

  if (error) {
    throw new Error(`Failed to create client: ${error.message}`);
  }

  return data;
}

export async function updateClient(
  clientId: string,
  clientData: ClientUpdate
): Promise<ClientRow> {
  const { data, error } = await supabaseAdmin
    .from("clients")
    .update(clientData)
    .eq("id", clientId)
    .select("id, team_id, name, company, contact_email, status, accent_color, notes, created_by, created_at, updated_at")
    .single();

  if (error) {
    throw new Error(`Failed to update client: ${error.message}`);
  }

  return data;
}

export async function archiveClient(clientId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("clients")
    .update({ status: "archived" })
    .eq("id", clientId);

  if (error) {
    throw new Error(`Failed to archive client: ${error.message}`);
  }
}

export async function hardDeleteClient(clientId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("clients")
    .delete()
    .eq("id", clientId);

  if (error) {
    throw new Error(`Failed to hard delete client: ${error.message}`);
  }
}

export async function countActiveClients(teamId?: string): Promise<number> {
  let query = supabaseAdmin
    .from("clients")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { count, error } = await query;
  if (error) {
    throw new Error(`Failed to count active clients: ${error.message}`);
  }
  return count ?? 0;
}

