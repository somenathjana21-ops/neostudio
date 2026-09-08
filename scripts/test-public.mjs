import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const envRaw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
const env = {};
for (const line of envRaw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
}

const SUPABASE_URL = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const BASE_URL = "http://localhost:3000";

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

async function runTests() {
  console.log("=== PHASE 9: PUBLIC SITE AUTOMATED VERIFICATION ===\n");

  // 1. Fetch team ID for test records
  const { data: team, error: teamErr } = await supabase
    .from("teams")
    .select("id")
    .limit(1)
    .single();

  if (teamErr || !team) {
    throw new Error(`Failed to fetch team: ${teamErr?.message}`);
  }

  // 2. Fetch admin member ID
  const { data: adminMember, error: memErr } = await supabase
    .from("members")
    .select("id")
    .eq("role", "admin")
    .limit(1)
    .single();

  if (memErr || !adminMember) {
    throw new Error(`Failed to find admin member: ${memErr?.message}`);
  }

  let pubProjectId = null;
  let draftProjectId = null;
  let inquiryId = null;

  try {
    // 3. Stage a published test project and an unpublished draft project
    const pubSlug = `pub-test-${Date.now()}`;
    const draftSlug = `draft-test-${Date.now()}`;

    const { data: pubProject, error: pubErr } = await supabase
      .from("projects")
      .insert({
        team_id: team.id,
        created_by: adminMember.id,
        title: "PUBLIC TEST CORP",
        slug: pubSlug,
        subtitle: "AUTONOMOUS SYSTEM",
        summary: "This is a verified published project.",
        body_md: "### Strategy\n* Point A\n* Point B",
        category: "web",
        is_published: true,
        is_featured: true,
        sort_order: 0,
      })
      .select()
      .single();

    if (pubErr) throw new Error(`Failed to insert published project: ${pubErr.message}`);
    pubProjectId = pubProject.id;

    const { data: draftProject, error: draftErr } = await supabase
      .from("projects")
      .insert({
        team_id: team.id,
        created_by: adminMember.id,
        title: "DRAFT SECRET CORP",
        slug: draftSlug,
        subtitle: "CONFIDENTIAL",
        summary: "This is a draft project.",
        category: "identity",
        is_published: false,
        is_featured: false,
        sort_order: 99,
      })
      .select()
      .single();

    if (draftErr) throw new Error(`Failed to insert draft project: ${draftErr.message}`);
    draftProjectId = draftProject.id;

    // 4. Test Public Routes Return 200
    console.log("1. Checking Public Route HTTP Statuses...");
    const routesToTest = [
      "/",
      "/work",
      "/team",
      "/contact",
      "/robots.txt",
      "/sitemap.xml",
    ];

    for (const route of routesToTest) {
      const res = await fetch(`${BASE_URL}${route}`);
      if (!res.ok) {
        throw new Error(`Route ${route} returned status ${res.status}`);
      }
      console.log(`  ✓ ${route} returned HTTP ${res.status}`);
    }

    // 5. Test Published vs Draft Project
    console.log("\n2. Checking Published vs Draft Access Control...");
    const pubRes = await fetch(`${BASE_URL}/work/${pubSlug}`);
    if (pubRes.status !== 200) {
      throw new Error(`Expected published project to return 200, got ${pubRes.status}`);
    }
    const pubHtml = await pubRes.text();
    if (!pubHtml.includes("PUBLIC TEST CORP")) {
      throw new Error("Published project HTML did not include project title");
    }
    console.log("  ✓ Published project accessible at /work/[slug] (200)");

    const draftRes = await fetch(`${BASE_URL}/work/${draftSlug}`);
    if (draftRes.status !== 404) {
      throw new Error(`Expected draft project to return 404 for unauthenticated public query, got ${draftRes.status}`);
    }
    console.log("  ✓ Draft unpublished project returns 404 for public visitor");

    // 6. Test Sitemap
    console.log("\n3. Checking Sitemap Generation...");
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    if (!sitemapXml.includes(`/work/${pubSlug}`)) {
      throw new Error("Sitemap does not include published project slug");
    }
    if (sitemapXml.includes(`/work/${draftSlug}`)) {
      throw new Error("Sitemap incorrectly includes draft project slug!");
    }
    if (sitemapXml.includes("/styleguide")) {
      throw new Error("Sitemap incorrectly includes /styleguide!");
    }
    console.log("  ✓ Sitemap includes published slug and strictly excludes draft and /styleguide");

    // 7. Test Robots.txt
    console.log("\n4. Checking Robots.txt Policy...");
    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    if (!robotsTxt.includes("Disallow: /panel/") || !robotsTxt.includes("Disallow: /api/")) {
      throw new Error("Robots.txt missing panel or api disallow directives");
    }
    console.log("  ✓ Robots.txt correctly disallows /panel/ and /api/");

    // 8. Test Inquiries Database Storage
    console.log("\n5. Testing Inquiries Intake...");
    const testInquiry = {
      name: "Neo Verification Lead",
      email: "verify@testcollective.org",
      company: "Test Lab",
      budget: "<$15K (RAPID FLAGSHIP)",
      message: "Testing public contact intake automated verification pipeline.",
    };

    const { data: inquiryRow, error: inqErr } = await supabase
      .from("inquiries")
      .insert(testInquiry)
      .select()
      .single();

    if (inqErr) throw new Error(`Failed to insert inquiry: ${inqErr.message}`);
    inquiryId = inquiryRow.id;
    console.log(`  ✓ Inquiry created successfully with ID: ${inquiryRow.id}`);

    console.log("\n=== ALL PHASE 9 AUTOMATED VERIFICATION CHECKS PASSED ===");
  } finally {
    // Clean up test inquiry if inserted
    if (inquiryId) {
      await supabase.from("inquiries").delete().eq("id", inquiryId);
      console.log("Cleaned up test inquiry.");
    }
    // Clean up test projects
    if (pubProjectId) {
      await supabase.from("projects").delete().eq("id", pubProjectId);
    }
    if (draftProjectId) {
      await supabase.from("projects").delete().eq("id", draftProjectId);
    }
    console.log("Cleaned up test projects.");
  }
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
