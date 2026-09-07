#!/usr/bin/env node
/**
 * NEOSTUDIO preflight.
 *
 * Verifies .env.local and the Supabase schema, and prints a report that
 * contains NO secret values — only variable names, lengths, and pass/fail.
 * This exists so Claude Code can confirm the environment is ready without
 * ever reading .env.local into its context.
 *
 * Usage:  node scripts/preflight.mjs
 * Exit:   0 = ready,  1 = not ready
 *
 * Requires Node 18+ (built-in fetch). No dependencies.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const REQUIRED = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SESSION_SECRET",
  "IP_HASH_PEPPER",
  "BOOTSTRAP_SECRET",
  "NEXT_PUBLIC_SITE_URL",
];

const SECRETS = ["SESSION_SECRET", "IP_HASH_PEPPER", "BOOTSTRAP_SECRET"];

const TABLES = [
  "teams", "members", "member_profiles", "clients", "client_messages",
  "projects", "project_media", "site_content", "inquiries",
  "audit_log", "login_attempts",
];

const BUCKETS = ["portfolio", "client-vault"];

const problems = [];
const warnings = [];
const ok = [];

const say = (s = "") => process.stdout.write(s + "\n");

// ------------------------------------------------------------ parse .env.local

const envPath = resolve(process.cwd(), ".env.local");

if (!existsSync(envPath)) {
  say("PREFLIGHT FAIL\n");
  say(`  .env.local not found at ${envPath}`);
  say("  Run this from the repository root, then: cp .env.example .env.local");
  process.exit(1);
}

const raw = readFileSync(envPath, "utf8");
const env = {};

for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  const key = trimmed.slice(0, eq).trim();
  const value = trimmed.slice(eq + 1);
  env[key] = value;
}

// -------------------------------------------------------------- check values

for (const key of REQUIRED) {
  const rawValue = env[key];

  if (rawValue === undefined) {
    problems.push(`${key} is missing from .env.local`);
    continue;
  }

  const value = rawValue.trim();

  if (value === "") {
    problems.push(`${key} is present but empty`);
    continue;
  }

  if (value !== rawValue) {
    warnings.push(`${key} has leading or trailing whitespace — remove it`);
  }

  if (/^["'].*["']$/.test(value)) {
    warnings.push(`${key} is wrapped in quotes — .env values take no quotes`);
  }

  if (value.includes("\r")) {
    warnings.push(`${key} contains a carriage return — save the file as LF, not CRLF`);
  }

  if (/^<.*>$/.test(value) || value.toLowerCase().includes("your-")) {
    problems.push(`${key} still holds a placeholder, not a real value`);
    continue;
  }

  if (SECRETS.includes(key) && value.length < 32) {
    problems.push(
      `${key} is only ${value.length} characters — generate 32 random bytes:\n` +
      `      node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
    );
    continue;
  }

  ok.push(`${key} set (${value.length} chars)`);
}

// URL shape
const url = (env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
if (url && !/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(url)) {
  warnings.push(
    "SUPABASE_URL does not look like https://<ref>.supabase.co — " +
    "copy it from Settings > API > Project URL"
  );
}

// Is the service role key actually the service role key?
// Decodes the JWT payload only. Never prints the key.
const key = (env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
if (key) {
  try {
    const parts = key.split(".");
    if (parts.length === 3) {
      const claims = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
      if (claims.role === "anon") {
        problems.push(
          "SUPABASE_SERVICE_ROLE_KEY holds the ANON key, not the service role key.\n" +
          "      Settings > API > Project API keys > service_role (click Reveal)."
        );
      } else if (claims.role === "service_role") {
        ok.push("SUPABASE_SERVICE_ROLE_KEY has role=service_role");
      }
    }
  } catch {
    warnings.push("SUPABASE_SERVICE_ROLE_KEY is not a decodable JWT — re-copy it");
  }
}

// ------------------------------------------------------------ check Supabase

let dbChecked = false;

if (url && key && !problems.length) {
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const missingTables = [];

  for (const table of TABLES) {
    try {
      const res = await fetch(
        `${url}/rest/v1/${table}?select=*&limit=1`,
        { headers }
      );
      if (!res.ok) missingTables.push(table);
    } catch (e) {
      problems.push(`Cannot reach Supabase at ${url} — ${e.message}`);
      missingTables.length = 0;
      break;
    }
  }

  if (missingTables.length) {
    problems.push(
      `${missingTables.length} table(s) not found: ${missingTables.join(", ")}\n` +
      "      Run supabase/migrations/0001_init.sql in the Supabase SQL editor."
    );
  } else if (!problems.length) {
    ok.push(`all ${TABLES.length} tables present`);
    dbChecked = true;
  }

  // buckets
  try {
    const res = await fetch(`${url}/storage/v1/bucket`, { headers });
    if (res.ok) {
      const list = await res.json();
      const names = new Set(list.map((b) => b.id ?? b.name));
      const missing = BUCKETS.filter((b) => !names.has(b));
      if (missing.length) {
        problems.push(
          `storage bucket(s) missing: ${missing.join(", ")}\n` +
          "      Run supabase/migrations/0002_storage.sql."
        );
      } else {
        const vault = list.find((b) => (b.id ?? b.name) === "client-vault");
        if (vault && vault.public === true) {
          problems.push(
            "client-vault bucket is PUBLIC. It must be private — " +
            "re-run 0002_storage.sql or flip it in Storage > Settings."
          );
        } else {
          ok.push("both storage buckets present, client-vault is private");
        }
      }
    }
  } catch {
    warnings.push("Could not list storage buckets");
  }
}

// -------------------------------------------------------------------- report

say("");
say("NEOSTUDIO preflight");
say("-".repeat(60));

for (const line of ok) say(`  PASS  ${line}`);
for (const line of warnings) say(`  WARN  ${line}`);
for (const line of problems) say(`  FAIL  ${line}`);

say("-".repeat(60));

if (problems.length) {
  say(`NOT READY — ${problems.length} problem(s) above.`);
  say("No secret values are printed by this script, by design.");
  process.exit(1);
}

say(dbChecked ? "READY — environment and database verified." : "READY — environment verified.");
say("No secret values are printed by this script, by design.");
process.exit(0);
