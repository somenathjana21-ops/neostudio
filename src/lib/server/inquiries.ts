import "server-only";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";

export type InquiryRow = Database["public"]["Tables"]["inquiries"]["Row"];
export type InquiryInsert = Database["public"]["Tables"]["inquiries"]["Insert"];

export async function createInquiry(data: InquiryInsert): Promise<InquiryRow> {
  const { data: row, error } = await supabaseAdmin
    .from("inquiries")
    .insert(data)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create inquiry: ${error.message}`);
  }

  return row;
}

export async function listInquiries(): Promise<InquiryRow[]> {
  const { data, error } = await supabaseAdmin
    .from("inquiries")
    .select("id, name, email, company, budget, message, converted_client_id, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list inquiries: ${error.message}`);
  }

  return data || [];
}

export async function convertInquiryToClient(
  inquiryId: string,
  teamId: string,
  memberId: string
) {
  const { data: clientId, error } = await supabaseAdmin.rpc("convert_inquiry", {
    p_inquiry_id: inquiryId,
    p_team_id: teamId,
    p_member_id: memberId,
  });

  if (error) {
    const message = error.message || "Failed to convert inquiry";
    if (message.includes("already been converted")) {
      throw new Error("This inquiry has already been converted to a client");
    }
    if (message.includes("Inquiry not found")) {
      throw new Error("Inquiry not found");
    }
    throw new Error(message);
  }

  if (!clientId) {
    throw new Error("Conversion succeeded but no client ID returned");
  }

  // Fetch the created client to return full row
  const { data: newClient, error: fetchError } = await supabaseAdmin
    .from("clients")
    .select("id, team_id, name, company, contact_email, status, accent_color, notes, created_by, created_at, updated_at")
    .eq("id", clientId)
    .single();

  if (fetchError || !newClient) {
    throw new Error(`Failed to fetch created client: ${fetchError?.message}`);
  }

  return newClient;
}

export async function countPendingInquiries(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .is("converted_client_id", null);

  if (error) {
    throw new Error(`Failed to count pending inquiries: ${error.message}`);
  }

  return count ?? 0;
}

