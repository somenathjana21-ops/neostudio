#!/usr/bin/env node
/**
 * NEOSTUDIO Production External Smoke Test Script
 *
 * Usage:
 *   node scripts/smoke.mjs [BASE_URL]
 *   e.g. node scripts/smoke.mjs https://neostudio.vercel.app
 *
 * READ-ONLY: Never writes to the database. Only makes HTTP GET requests.
 *
 * Checks:
 * 1. Public routes return 200 (/, /work, /team, /contact, /login, /robots.txt, /sitemap.xml).
 * 2. Unpublished project slug returns 404 (/work/hyper-ledger, /work/orbital-archive).
 * 3. /panel and /panel/team redirect to /login when logged out (HTTP 307/302).
 * 4. /styleguide contains noindex (header or meta tag).
 * 5. Security headers are present (X-Frame-Options, X-Content-Type-Options, Referrer-Policy).
 * 6. No Supabase URL or key appears in any public page HTML source.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

let baseUrl = process.argv[2];

if (!baseUrl) {
  // Check if .env.local exists for fallback
  const envPath = resolve(process.cwd(), ".env.local");
  if (existsSync(envPath)) {
    const raw = readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      if (line.startsWith("NEXT_PUBLIC_SITE_URL=")) {
        baseUrl = line.split("=")[1]?.trim();
        break;
      }
    }
  }
}

if (!baseUrl) {
  baseUrl = "http://localhost:3000";
}

baseUrl = baseUrl.replace(/\/+$/, "");

console.log("============================================================");
console.log(`NEOSTUDIO PRODUCTION SMOKE TEST`);
console.log(`Target Base URL: ${baseUrl}`);
console.log(`Mode: READ-ONLY (Zero DB mutations)`);
console.log("============================================================\n");

const results = [];

function record(name, passed, detail = "") {
  results.push({ name, passed, detail });
  const badge = passed ? "\x1b[32mPASS\x1b[0m" : "\x1b[31mFAIL\x1b[0m";
  console.log(`[${badge}] ${name}${detail ? " — " + detail : ""}`);
}

async function run() {
  // Read known secrets from .env.local if present, to check for leaks
  let knownSupabaseUrl = "";
  let knownServiceKey = "";
  const envPath = resolve(process.cwd(), ".env.local");
  if (existsSync(envPath)) {
    const raw = readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      if (line.startsWith("SUPABASE_URL=")) knownSupabaseUrl = line.split("=")[1]?.trim() || "";
      if (line.startsWith("SUPABASE_SERVICE_ROLE_KEY=")) knownServiceKey = line.split("=")[1]?.trim() || "";
    }
  }

  // 1. Check Public Routes return 200
  console.log("--- 1. Public Routes Status Checks ---");
  const publicRoutes = [
    "/",
    "/work",
    "/team",
    "/contact",
    "/login",
    "/robots.txt",
    "/sitemap.xml",
  ];

  const htmlBodies = new Map();

  for (const route of publicRoutes) {
    try {
      const res = await fetch(`${baseUrl}${route}`);
      const isOk = res.status === 200;
      record(`Route ${route} returns 200`, isOk, `Status: ${res.status}`);
      if (isOk) {
        const text = await res.text();
        htmlBodies.set(route, text);
      }
    } catch (err) {
      record(`Route ${route} reachable`, false, err.message);
    }
  }

  // 2. Check Unpublished Slugs return 404
  console.log("\n--- 2. Unpublished Project Slugs 404 Check ---");
  const unpublishedSlugs = ["hyper-ledger", "synth-kinetics", "orbital-archive", "nonexistent-project-slug"];
  for (const slug of unpublishedSlugs) {
    try {
      const res = await fetch(`${baseUrl}/work/${slug}`);
      const is404 = res.status === 404;
      record(`Unpublished slug /work/${slug} returns 404`, is404, `Status: ${res.status}`);
    } catch (err) {
      record(`Slug /work/${slug} check`, false, err.message);
    }
  }

  // 3. Unauthenticated /panel Redirects to /login
  console.log("\n--- 3. Logged-Out Panel Route Protection ---");
  try {
    const panelRes = await fetch(`${baseUrl}/panel`, { redirect: "manual" });
    const isRedirect = panelRes.status === 307 || panelRes.status === 302;
    const location = panelRes.headers.get("location") || "";
    const targetsLogin = location.includes("/login");
    record(
      "Unauthenticated /panel redirects to /login",
      isRedirect && targetsLogin,
      `Status: ${panelRes.status}, Location: ${location}`
    );
  } catch (err) {
    record("Unauthenticated /panel check", false, err.message);
  }

  try {
    const teamRes = await fetch(`${baseUrl}/panel/team`, { redirect: "manual" });
    const isRedirect = teamRes.status === 307 || teamRes.status === 302;
    const location = teamRes.headers.get("location") || "";
    const targetsLogin = location.includes("/login");
    record(
      "Unauthenticated /panel/team redirects to /login",
      isRedirect && targetsLogin,
      `Status: ${teamRes.status}, Location: ${location}`
    );
  } catch (err) {
    record("Unauthenticated /panel/team check", false, err.message);
  }

  // 4. /styleguide is noindex
  console.log("\n--- 4. /styleguide noindex Metadata Check ---");
  try {
    const styleguideRes = await fetch(`${baseUrl}/styleguide`);
    const xRobotsHeader = styleguideRes.headers.get("x-robots-tag") || "";
    const styleguideHtml = await styleguideRes.text();
    htmlBodies.set("/styleguide", styleguideHtml);

    const hasNoindexTag =
      styleguideHtml.includes('name="robots" content="noindex') ||
      styleguideHtml.includes('name="robots" content="none') ||
      styleguideHtml.includes("noindex, nofollow") ||
      styleguideHtml.includes("noindex,nofollow");

    const hasNoindexHeader = xRobotsHeader.includes("noindex");
    const isNoindex = hasNoindexTag || hasNoindexHeader;

    record(
      "/styleguide is marked noindex",
      isNoindex,
      hasNoindexHeader ? `Header: ${xRobotsHeader}` : `HTML meta tag verified`
    );
  } catch (err) {
    record("/styleguide noindex check", false, err.message);
  }

  // 5. Security Headers Present
  console.log("\n--- 5. HTTP Security Headers Check ---");
  try {
    const rootRes = await fetch(`${baseUrl}/`);
    const headers = rootRes.headers;

    const xFrame = headers.get("x-frame-options");
    const xContentType = headers.get("x-content-type-options");
    const referrer = headers.get("referrer-policy");

    record("Header: X-Frame-Options present", Boolean(xFrame), `Value: ${xFrame || "MISSING"}`);
    record(
      "Header: X-Content-Type-Options present",
      Boolean(xContentType),
      `Value: ${xContentType || "MISSING"}`
    );
    record("Header: Referrer-Policy present", Boolean(referrer), `Value: ${referrer || "MISSING"}`);
  } catch (err) {
    record("Security headers check", false, err.message);
  }

  // 6. No Supabase URL or Key Appears in Public Source
  console.log("\n--- 6. Source Leakage Audit ---");
  let anyLeak = false;

  for (const [route, html] of htmlBodies.entries()) {
    const leaks = [];

    // Check generic supabase URL
    if (html.includes(".supabase.co")) {
      leaks.push("supabase.co domain found in source");
    }

    // Check specific known URL
    if (knownSupabaseUrl && html.includes(knownSupabaseUrl)) {
      leaks.push("Configured SUPABASE_URL found in source");
    }

    // Check known service key
    if (knownServiceKey && html.includes(knownServiceKey)) {
      leaks.push("Configured SUPABASE_SERVICE_ROLE_KEY found in source");
    }

    // Check for service_role literal keyword
    if (html.includes("service_role")) {
      leaks.push("'service_role' literal found in source");
    }

    // Check for raw JWT pattern with Supabase claims
    if (html.includes("eyJhbGciOi") && (html.includes("supabase") || html.includes("anon") || html.includes("service_role"))) {
      leaks.push("Supabase JWT pattern found in source");
    }

    const routeClean = leaks.length === 0;
    if (!routeClean) anyLeak = true;
    record(
      `No Supabase URL or key leaked in ${route}`,
      routeClean,
      routeClean ? "Clean" : `LEAK DETECTED: ${leaks.join(", ")}`
    );
  }

  // Summary
  console.log("\n============================================================");
  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const failed = total - passed;

  if (failed === 0) {
    console.log(`\x1b[32mSMOKE TEST PASSED: All ${total} checks succeeded.\x1b[0m`);
    console.log("Ready for deployment verification against live URL.");
    console.log("============================================================\n");
    process.exit(0);
  } else {
    console.log(`\x1b[31mSMOKE TEST FAILED: ${failed} of ${total} checks failed.\x1b[0m`);
    console.log("============================================================\n");
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("Smoke test runner error:", err);
  process.exit(1);
});
