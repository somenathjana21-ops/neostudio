import "server-only";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "./supabase";
import { env } from "./env";

export function hashIp(ip: string): string {
  // Cap length to protect against abuse in headers
  const cleanIp = ip.trim().slice(0, 100);
  return createHash("sha256")
    .update(cleanIp + env.IP_HASH_PEPPER)
    .digest("hex");
}

export async function countRecentFailedAttempts(ipHash: string, windowMinutes = 15): Promise<number> {
  const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

  const { count, error } = await supabaseAdmin
    .from("login_attempts")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .eq("succeeded", false)
    .gt("created_at", cutoff);

  if (error) {
    console.error("Failed to check rate limit:", error.message);
    return 0;
  }

  return count ?? 0;
}

export async function recordLoginAttempt(
  ipHash: string,
  codePrefix: string | null,
  succeeded: boolean
): Promise<void> {
  const { error } = await supabaseAdmin.from("login_attempts").insert({
    ip_hash: ipHash,
    code_prefix: codePrefix,
    succeeded,
  });

  if (error) {
    console.error("Failed to record login attempt:", error.message);
  }
}

export async function pruneOldLoginAttempts(olderThanHours = 24): Promise<void> {
  const cutoff = new Date(Date.now() - olderThanHours * 60 * 60 * 1000).toISOString();

  const { error } = await supabaseAdmin
    .from("login_attempts")
    .delete()
    .lt("created_at", cutoff);

  if (error) {
    console.error("Failed to prune login attempts:", error.message);
  }
}
