import "server-only";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";
import { createClient } from "./clients";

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
  const { data: inquiry, error: findError } = await supabaseAdmin
    .from("inquiries")
    .select("id, name, email, company, budget, message, converted_client_id")
    .eq("id", inquiryId)
    .single();

  if (findError || !inquiry) {
    throw new Error("Inquiry not found");
  }

  if (inquiry.converted_client_id) {
    throw new Error("This inquiry has already been converted to a client");
  }

  // Create client record
  const newClient = await createClient({
    team_id: teamId,
    name: inquiry.name,
    company: inquiry.company ?? null,
    contact_email: inquiry.email,
    status: "lead",
    accent_color: "acid",
    notes: `Converted from inquiry.\nBudget: ${inquiry.budget || "N/A"}\nMessage: ${inquiry.message}`,
    created_by: memberId,
  });

  // Link back to inquiry
  const { error: updateError } = await supabaseAdmin
    .from("inquiries")
    .update({ converted_client_id: newClient.id })
    .eq("id", inquiryId);

  if (updateError) {
    throw new Error(`Failed to link client to inquiry: ${updateError.message}`);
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

