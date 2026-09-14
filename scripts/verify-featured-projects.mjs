import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { WebSocket } from "ws";

// Polyfill WebSocket for Node.js 20
global.WebSocket = WebSocket;

config({ path: ".env.local" });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function verifyProjects() {
  console.log("=".repeat(80));
  console.log("NEOSTUDIO - Featured Projects Database Verification");
  console.log("=".repeat(80));

  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, title, slug, is_published, is_featured, accent, sort_order, created_at, cover_url")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error.message);
    process.exit(1);
  }

  console.log(`\nTotal projects found: ${projects.length}\n`);

  console.log("─".repeat(80));
  console.log("ALL PROJECTS:");
  console.log("─".repeat(80));
  
  projects.forEach((p, i) => {
    const status = [];
    if (p.is_published) status.push("PUBLISHED");
    else status.push("DRAFT");
    if (p.is_featured) status.push("FEATURED");
    
    const willAppearOnHomepage = p.is_published && p.is_featured;
    
    console.log(`${i + 1}. ${p.title}`);
    console.log(`   ID: ${p.id}`);
    console.log(`   Slug: /work/${p.slug}`);
    console.log(`   Status: ${status.join(" | ")}`);
    console.log(`   Accent: ${p.accent}`);
    console.log(`   Sort Order: ${p.sort_order}`);
    console.log(`   Created: ${p.created_at}`);
    console.log(`   Cover: ${p.cover_url ? "YES" : "NO"}`);
    console.log(`   → Will appear on homepage: ${willAppearOnHomepage ? "✅ YES" : "❌ NO"}`);
    console.log("");
  });

  console.log("─".repeat(80));
  console.log("HOMEPAGE ELIGIBLE PROJECTS (is_published=true AND is_featured=true):");
  console.log("─".repeat(80));
  
  const homepageProjects = projects.filter(p => p.is_published && p.is_featured);
  
  if (homepageProjects.length === 0) {
    console.log("❌ NO PROJECTS CURRENTLY ELIGIBLE FOR HOMEPAGE FEATURED SECTION");
    console.log("");
    console.log("To fix: In the panel, ensure the project has BOTH:");
    console.log("  1. PUBLISH NOW button clicked (shows '● PUBLISHED')");
    console.log("  2. ★ FEATURED button clicked (shows acid background)");
  } else {
    homepageProjects.forEach((p, i) => {
      console.log(`${i + 1}. ${p.title} (slug: ${p.slug}, accent: ${p.accent})`);
    });
  }

  console.log("\n" + "=".repeat(80));
  console.log("RECOMMENDATIONS:");
  console.log("=".repeat(80));
  
  const draftFeatured = projects.filter(p => !p.is_published && p.is_featured);
  if (draftFeatured.length > 0) {
    console.log(`\n⚠️  ${draftFeatured.length} project(s) are FEATURED but NOT PUBLISHED:`);
    draftFeatured.forEach(p => {
      console.log(`   - "${p.title}" (slug: ${p.slug}) - Needs PUBLISH NOW`);
    });
  }

  const publishedNotFeatured = projects.filter(p => p.is_published && !p.is_featured);
  if (publishedNotFeatured.length > 0) {
    console.log(`\n📋 ${publishedNotFeatured.length} project(s) are PUBLISHED but NOT FEATURED:`);
    publishedNotFeatured.forEach(p => {
      console.log(`   - "${p.title}" (slug: ${p.slug}) - Could be featured`);
    });
  }

  console.log("\n" + "=".repeat(80));
}

verifyProjects().catch(console.error);