import "server-only";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";

type TeamRow = Database["public"]["Tables"]["teams"]["Row"];

export async function getFirstTeam(): Promise<TeamRow | null> {
  const { data, error } = await supabaseAdmin
    .from("teams")
    .select("id, name, slug, created_at")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch team: ${error.message}`);
  }

  return data;
}

export async function createInitialTeam(name: string, slug: string): Promise<TeamRow> {
  const { data, error } = await supabaseAdmin
    .from("teams")
    .insert({ name, slug })
    .select("id, name, slug, created_at")
    .single();

  if (error) {
    throw new Error(`Failed to create team: ${error.message}`);
  }

  return data;
}
