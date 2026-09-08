#!/usr/bin/env node
/**
 * NEOSTUDIO Admin Code Reissuance Utility
 *
 * Use this script to recover access to the founding admin account when the
 * plaintext code was lost after initial bootstrap or seed.
 *
 * Generates a fresh Crockford Base32 code (NEO-<PREFIX6>-<SECRET16>), hashes
 * the 16-character secret with bcrypt cost 12, updates the members table,
 * records an audit log entry, and prints the new code to stdout once.
 *
 * Safe: Does NOT delete teams, projects, media, or client workspaces.
 *
 * Usage: node scripts/reissue-admin-code.mjs
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function randomCrockford(len) {
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += CROCKFORD_ALPHABET[bytes[i] % CROCKFORD_ALPHABET.length];
  }
  return out;
}

const envPath = resolve(process.cwd(), ".env.local");
if (!existsSync(envPath)) {
  console.error("Error: .env.local not found at", envPath);
  process.exit(1);
}

const raw = readFileSync(envPath, "utf8");
const env = {};
for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
}

const supabaseUrl = env.SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error("Error: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing from .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  console.log("============================================================");
  console.log("NEOSTUDIO ADMIN ACCESS REISSUANCE");
  console.log("============================================================\n");

  // 1. Locate Founding Admin
  const { data: admins, error: fetchErr } = await supabase
    .from("members")
    .select("id, team_id, display_name, role, code_prefix, is_active")
    .eq("role", "admin")
    .order("created_at", { ascending: true })
    .limit(1);

  if (fetchErr) {
    console.error("Error: Failed to query members table:", fetchErr.message);
    process.exit(1);
  }

  if (!admins || admins.length === 0) {
    console.error("Error: No admin member found in database.");
    console.error("Run `npm run bootstrap` or `node scripts/seed.mjs` first.");
    process.exit(1);
  }

  const admin = admins[0];
  console.log(`Found target admin: ${admin.display_name} (${admin.id})`);
  console.log(`Current code prefix: ${admin.code_prefix}`);

  // 2. Generate Crockford Access Code
  const prefix = randomCrockford(6);
  const secret = randomCrockford(16);
  const fullCode = `NEO-${prefix}-${secret}`;

  console.log("\nGenerating fresh cryptographic Crockford access code...");
  const salt = bcrypt.genSaltSync(12);
  const codeHash = bcrypt.hashSync(secret, salt);

  // 3. Update Member Credentials
  const { error: updateErr } = await supabase
    .from("members")
    .update({
      code_prefix: prefix,
      code_hash: codeHash,
      is_active: true,
    })
    .eq("id", admin.id);

  if (updateErr) {
    console.error("Error: Failed to update admin credentials:", updateErr.message);
    process.exit(1);
  }

  // 4. Record Audit Log
  await supabase.from("audit_log").insert({
    member_id: admin.id,
    action: "admin_code_reissued",
    entity: "members",
    entity_id: admin.id,
    meta: {
      reissued_via: "scripts/reissue-admin-code.mjs",
      new_code_prefix: prefix,
      timestamp: new Date().toISOString(),
    },
  });

  console.log("\n============================================================");
  console.log("SUCCESS: ADMIN ACCESS CODE REISSUED");
  console.log("============================================================");
  console.log(`Member:       ${admin.display_name}`);
  console.log(`Prefix:       ${prefix}`);
  console.log(`ACCESS CODE:  ${fullCode}`);
  console.log("============================================================");
  console.log("SAVE THIS CODE NOW. It will NOT be displayed again.");
  console.log("Login URL: http://localhost:3000/login\n");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
