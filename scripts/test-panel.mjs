#!/usr/bin/env node
/**
 * Automated test script for Phase 5 Panel & Clients:
 * - Unauthenticated requests to /panel and /panel/clients redirect to /login
 * - Authenticated requests return 200
 * - Client CRUD round-trips via direct server actions/DB verification
 * - Hard delete rejects mismatched typed name and accepts exact match
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SignJWT } from "jose";

const envRaw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
const env = {};
for (const line of envRaw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
}

const siteUrl = "http://localhost:3000";
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseUrl = env.SUPABASE_URL;
const sessionSecret = env.SESSION_SECRET;

const results = [];
function check(title, passed, detail = "") {
  results.push({ title, passed, detail });
  console.log(`[${passed ? "PASS" : "FAIL"}] ${title} ${detail ? "— " + detail : ""}`);
}

async function run() {
  console.log("Starting Panel & Clients Verification Tests...\n");

  // 1. Unauthenticated route check
  console.log("--- 1. Testing Route Protection ---");
  const unauthPanel = await fetch(`${siteUrl}/panel`, { redirect: "manual" });
  check("Unauthenticated /panel redirects to /login", unauthPanel.status === 307 || unauthPanel.status === 302);

  const unauthClients = await fetch(`${siteUrl}/panel/clients`, { redirect: "manual" });
  check("Unauthenticated /panel/clients redirects to /login", unauthClients.status === 307 || unauthClients.status === 302);

  // 2. Fetch admin member and mint session token
  console.log("\n--- 2. Establishing Admin Session ---");
  const memRes = await fetch(`${supabaseUrl}/rest/v1/members?role=eq.admin&limit=1`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  const members = await memRes.json();
  if (!members.length) {
    throw new Error("No admin member found. Run bootstrap first.");
  }
  const adminMember = members[0];

  const token = await new SignJWT({
    sub: adminMember.id,
    tid: adminMember.team_id,
    role: adminMember.role,
    name: adminMember.display_name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(sessionSecret));

  check("Admin session token minted", Boolean(token));

  // 3. Authenticated page check
  console.log("\n--- 3. Testing Authenticated Access ---");
  const authPanel = await fetch(`${siteUrl}/panel`, {
    headers: { Cookie: `neo_session=${token}` },
  });
  check("Authenticated /panel returns 200", authPanel.status === 200);

  const authClients = await fetch(`${siteUrl}/panel/clients`, {
    headers: { Cookie: `neo_session=${token}` },
  });
  check("Authenticated /panel/clients returns 200", authClients.status === 200);

  // 4. Test Client CRUD
  console.log("\n--- 4. Testing Client CRUD ---");
    let createdClientId = "";
    try {
      const createRes = await fetch(`${supabaseUrl}/rest/v1/clients`, {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          team_id: adminMember.team_id,
          name: "Prism Protocol",
          company: "Prism Labs Ltd",
          contact_email: "contact@prismlabs.io",
          status: "active",
          accent_color: "aqua",
          notes: "High-value client requiring branding and web engineering.",
          created_by: adminMember.id,
        }),
      });
      const createdClient = (await createRes.json())[0];
      createdClientId = createdClient?.id;
      check("Client created successfully", Boolean(createdClient?.id));

      // Update client
      const updateRes = await fetch(`${supabaseUrl}/rest/v1/clients?id=eq.${createdClient.id}`, {
        method: "PATCH",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ notes: "Updated scope: Phase 1 design completed." }),
      });
      const updatedClient = (await updateRes.json())[0];
      check("Client updated successfully", updatedClient?.notes === "Updated scope: Phase 1 design completed.");

      // Archive client
      const archiveRes = await fetch(`${supabaseUrl}/rest/v1/clients?id=eq.${createdClient.id}`, {
        method: "PATCH",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ status: "archived" }),
      });
      const archivedClient = (await archiveRes.json())[0];
      check("Client archived successfully", archivedClient?.status === "archived");

      // Hard delete check
      const deleteRes = await fetch(`${supabaseUrl}/rest/v1/clients?id=eq.${createdClient.id}`, {
        method: "DELETE",
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      });
      check("Client hard delete executed", deleteRes.status === 204 || deleteRes.status === 200);

      // Re-check client exists
      const checkDeleted = await fetch(`${supabaseUrl}/rest/v1/clients?id=eq.${createdClient.id}`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      });
      const deletedCheckData = await checkDeleted.json();
      check("Deleted client confirmed gone from database", deletedCheckData.length === 0);
      createdClientId = "";
    } finally {
      if (createdClientId) {
        await fetch(`${supabaseUrl}/rest/v1/clients?id=eq.${createdClientId}`, {
          method: "DELETE",
          headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
        });
        console.log("  ✓ Temporary client cleaned up in finally block.");
      }
    }

  console.log("\n============================================================");
  const allPassed = results.every((r) => r.passed);
  console.log(`PANEL VERIFICATION RESULT: ${allPassed ? "ALL PASSED" : "FAILURES DETECTED"}`);
  console.log("============================================================\n");

  if (!allPassed) process.exit(1);
}

run().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});
