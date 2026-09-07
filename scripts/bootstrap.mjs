#!/usr/bin/env node
/**
 * NEOSTUDIO bootstrap script.
 * Calls /api/bootstrap to create the first team and founding admin member.
 * Prints the one-time access code to console.
 *
 * Usage: node scripts/bootstrap.mjs
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");
if (!existsSync(envPath)) {
  console.error("Error: .env.local not found");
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

const bootstrapSecret = env.BOOTSTRAP_SECRET;
const siteUrl = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

if (!bootstrapSecret) {
  console.error("Error: BOOTSTRAP_SECRET missing from .env.local");
  process.exit(1);
}

console.log("Contacting bootstrap endpoint at:", `${siteUrl}/api/bootstrap`);

try {
  const res = await fetch(`${siteUrl}/api/bootstrap`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-bootstrap-secret": bootstrapSecret,
    },
  });

  if (res.status === 410) {
    console.log("Bootstrap already completed: teams table is non-empty (410 Gone).");
    process.exit(0);
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: res.statusText }));
    console.error(`Bootstrap failed (${res.status}):`, errorData.error);
    process.exit(1);
  }

  const data = await res.json();
  console.log("\n============================================================");
  console.log("NEOSTUDIO BOOTSTRAP SUCCESSFUL");
  console.log("============================================================");
  console.log("Team:         ", data.team.name);
  console.log("Admin Member: ", data.member.displayName);
  console.log("\nYOUR FOUNDING ACCESS CODE (SAVE IN A PASSWORD MANAGER NOW):");
  console.log(`>>>  ${data.code}  <<<`);
  console.log("\nThis plaintext code is NEVER shown again and cannot be retrieved.");
  console.log("============================================================\n");
} catch (err) {
  console.error("Network error during bootstrap:", err.message);
  process.exit(1);
}
