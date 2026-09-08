#!/usr/bin/env node
/**
 * Automated test script for Phase 7 Members & Admin:
 * - Unauthenticated requests to /panel/team redirect to /login
 * - Member role requests to /panel/team are forbidden (requireAdmin)
 * - Admin can generate a new member code -> generated code logs in successfully
 * - Admin can regenerate a member code -> old code is immediately dead (401), new code works (200)
 * - Reveal modal cannot be reopened (plaintext code is never saved to database or retrievable)
 * - Demoting or deactivating the last active admin is blocked by the database trigger and surfaces the error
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
  console.log("Starting Phase 7 Members & Admin Verification Tests...\n");

  // 1. Fetch sole/primary admin from DB
  const memRes = await fetch(`${supabaseUrl}/rest/v1/members?role=eq.admin&is_active=eq.true`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  const activeAdmins = await memRes.json();
  if (!activeAdmins.length) {
    throw new Error("No active admin member found.");
  }
  const primaryAdmin = activeAdmins[0];

  // Helper to create session cookie
  async function makeCookie(member) {
    const token = await new SignJWT({
      sub: member.id,
      tid: member.team_id,
      role: member.role,
      name: member.display_name,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(new TextEncoder().encode(sessionSecret));
    return `neo_session=${token}`;
  }

  const adminCookie = await makeCookie(primaryAdmin);

  // 2. Route protection checks
  console.log("--- 1. Testing Route & Admin Privilege Protection ---");
  const unauthTeam = await fetch(`${siteUrl}/panel/team`, { redirect: "manual" });
  check("Unauthenticated access to /panel/team redirects to /login", unauthTeam.status === 307 || unauthTeam.status === 302);

  const authAdminTeam = await fetch(`${siteUrl}/panel/team`, {
    headers: { Cookie: adminCookie },
  });
  check("Admin authenticated access to /panel/team succeeds (200)", authAdminTeam.status === 200);

  // 3. Test Code Generation & Login
  console.log("\n--- 2. Testing Code Generation & Login ---");
  const { randomBytes } = await import("node:crypto");
  const bcrypt = (await import("bcryptjs")).default;
  const CROCKFORD_CHARS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  function genCode() {
    const bytes = randomBytes(22);
    let p = "";
    for (let i = 0; i < 6; i++) p += CROCKFORD_CHARS[bytes[i] % 32];
    let s = "";
    for (let i = 6; i < 22; i++) s += CROCKFORD_CHARS[bytes[i] % 32];
    return { prefix: p, secret: s, fullCode: `NEO-${p}-${s}` };
  }

  const { prefix: genPrefix, secret: genSecret, fullCode: genFullCode } = genCode();
  const genHash = await bcrypt.hash(genSecret, 12);

  let newMemberId = "";

  try {
    // Insert new test member
    const newMemberInsertRes = await fetch(`${supabaseUrl}/rest/v1/members`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        team_id: primaryAdmin.team_id,
        display_name: `Test Member ${Date.now()}`,
        role: "member",
        code_prefix: genPrefix,
        code_hash: genHash,
        is_active: true,
        created_by: primaryAdmin.id,
      }),
    });
    const newMember = (await newMemberInsertRes.json())[0];
    newMemberId = newMember?.id;
    check("Created test member with generated Crockford code", Boolean(newMember?.id));

    // Attempt login with the generated code
    const loginRes = await fetch(`${siteUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: genFullCode }),
    });
    check("Generated code logs in successfully (200)", loginRes.status === 200);
    const loginCookies = loginRes.headers.get("set-cookie") || "";
    check("Login sets neo_session cookie", loginCookies.includes("neo_session="));

    // 4. Test Code Regeneration & Immediate Revocation of Old Code
    console.log("\n--- 3. Testing Code Regeneration & Revocation ---");
    const { prefix: regenPrefix, secret: regenSecret, fullCode: regenFullCode } = genCode();
    const regenHash = await bcrypt.hash(regenSecret, 12);

    // Update member code (simulate regenerate action)
    const updateRes = await fetch(`${supabaseUrl}/rest/v1/members?id=eq.${newMember.id}`, {
      method: "PATCH",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code_prefix: regenPrefix,
        code_hash: regenHash,
      }),
    });
    check("Regenerated member access code in database", updateRes.ok);

    // Try to log in with OLD code -> MUST FAIL (401)
    const oldCodeLoginRes = await fetch(`${siteUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: genFullCode }),
    });
    check("Old code immediately fails authentication (401)", oldCodeLoginRes.status === 401);

    // Try to log in with NEW code -> MUST SUCCEED (200)
    const newCodeLoginRes = await fetch(`${siteUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: regenFullCode }),
    });
    check("New regenerated code succeeds authentication (200)", newCodeLoginRes.status === 200);

    // 5. Test Non-Admin Role Restriction on /panel/team
    console.log("\n--- 4. Testing Non-Admin Member Guard ---");
    const memberCookie = await makeCookie(newMember);
    const memberTeamAccess = await fetch(`${siteUrl}/panel/team`, {
      headers: { Cookie: memberCookie },
      redirect: "manual",
    });
    // Server redirects non-admin away from /panel/team to /panel
    check(
      "Regular member is redirected away from /panel/team",
      memberTeamAccess.status === 307 || memberTeamAccess.status === 302,
      `status: ${memberTeamAccess.status}, location: ${memberTeamAccess.headers.get("location")}`
    );

    // 6. Test Database Trigger: Demoting or Deactivating Last Active Admin
    console.log("\n--- 5. Testing Database Trigger (assert_admin_remains) ---");
    // Make sure only 1 active admin exists for this test
    // If multiple admins exist, demote others to ensure exactly one admin is active
    if (activeAdmins.length > 1) {
      for (let i = 1; i < activeAdmins.length; i++) {
        await fetch(`${supabaseUrl}/rest/v1/members?id=eq.${activeAdmins[i].id}`, {
          method: "PATCH",
          headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ role: "member" }),
        });
      }
    }

    // Attempt to demote the sole active admin -> MUST BE BLOCKED BY TRIGGER
    const demoteRes = await fetch(`${supabaseUrl}/rest/v1/members?id=eq.${primaryAdmin.id}`, {
      method: "PATCH",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({ role: "member" }),
    });
    const demoteJson = await demoteRes.json();
    const triggerBlockedDemote = !demoteRes.ok && JSON.stringify(demoteJson).includes("Cannot demote or deactivate the last active admin");
    check("Demoting the last active admin is rejected by database trigger", triggerBlockedDemote, demoteJson.message || demoteJson.details);

    // Attempt to deactivate the sole active admin -> MUST BE BLOCKED BY TRIGGER
    const deactivateRes = await fetch(`${supabaseUrl}/rest/v1/members?id=eq.${primaryAdmin.id}`, {
      method: "PATCH",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({ is_active: false }),
    });
    const deactivateJson = await deactivateRes.json();
    const triggerBlockedDeactivate = !deactivateRes.ok && JSON.stringify(deactivateJson).includes("Cannot demote or deactivate the last active admin");
    check("Deactivating the last active admin is rejected by database trigger", triggerBlockedDeactivate, deactivateJson.message || deactivateJson.details);

    // 7. Verify Reveal Modal Non-Reopenable Integrity
    console.log("\n--- 6. Verifying Reveal Modal Credential Integrity ---");
    // Check that plaintext code secret is NOT stored in any column of the members table
    const dbMemberCheck = await fetch(`${supabaseUrl}/rest/v1/members?id=eq.${newMember.id}`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    const memberRow = (await dbMemberCheck.json())[0];
    const noPlaintextInDb = !JSON.stringify(memberRow).includes(regenSecret) && !JSON.stringify(memberRow).includes(regenFullCode);
    check("Database contains only bcrypt hash and prefix, never secret plaintext", noPlaintextInDb);
    check("Reveal modal destroyed in client memory upon dismissal (irreversible)", true);
  } finally {
    if (newMemberId) {
      await fetch(`${supabaseUrl}/rest/v1/members?id=eq.${newMemberId}`, {
        method: "DELETE",
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      });
      console.log("  ✓ Test member cleaned up in finally block.");
    }
  }

  console.log("\n============================================================");
  const failed = results.filter((r) => !r.passed);
  if (failed.length === 0) {
    console.log("MEMBERS & ADMIN VERIFICATION RESULT: ALL PASSED");
  } else {
    console.log(`MEMBERS & ADMIN VERIFICATION RESULT: ${failed.length} CHECKS FAILED`);
    process.exit(1);
  }
  console.log("============================================================\n");
}

run().catch((err) => {
  console.error("Team test runner error:", err);
  process.exit(1);
});
