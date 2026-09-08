#!/usr/bin/env node
/**
 * Content safety script for production readiness:
 * 1. Sets is_published = false on seeded showcase projects (hyper-ledger, synth-kinetics, orbital-archive).
 * 2. Purges mock leftover projects from previous test runs (syndicate-protocol, kinetic-hyperdrive, aura-artificial).
 * 3. Deletes seeded clients (Aethelgard Labs, Mantis Cybernetics) and leftover mock clients.
 * 4. Purges all associated vault messages and referenced storage objects in 'client-vault'.
 * 5. Preserves member profiles and site_content untouched.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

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
  console.log("NEOSTUDIO PRODUCTION CONTENT SAFETY SANITIZATION");
  console.log("============================================================\n");

  // 1. Projects Sanitization
  console.log("--- 1. Sanitizing Projects ---");
  const seededSlugs = ["hyper-ledger", "synth-kinetics", "orbital-archive"];
  
  // Set is_published = false on seeded showcase projects
  for (const slug of seededSlugs) {
    const { data, error } = await supabase
      .from("projects")
      .update({ is_published: false, updated_at: new Date().toISOString() })
      .eq("slug", slug)
      .select("id, slug, title, is_published");

    if (error) {
      console.error(`Error unpublishing project ${slug}:`, error.message);
    } else if (data && data.length > 0) {
      console.log(`✓ Set is_published = false on seeded project: ${data[0].title} (${slug})`);
    } else {
      console.log(`- Project ${slug} not found in database.`);
    }
  }

  // Delete leftover test/mock projects from prior capture runs
  const mockSlugs = ["syndicate-protocol", "kinetic-hyperdrive", "aura-artificial"];
  for (const slug of mockSlugs) {
    const { data: pData } = await supabase.from("projects").select("id").eq("slug", slug);
    if (pData && pData.length > 0) {
      for (const p of pData) {
        await supabase.from("project_media").delete().eq("project_id", p.id);
      }
    }
    const { data: delData, error: delErr } = await supabase
      .from("projects")
      .delete()
      .eq("slug", slug)
      .select("slug, title");

    if (delErr) {
      console.warn(`Warning deleting mock project ${slug}:`, delErr.message);
    } else if (delData && delData.length > 0) {
      console.log(`✓ Purged leftover mock project: ${delData[0].title} (${slug})`);
    }
  }

  // Verify no projects remain published
  const { data: publishedProjects, error: pubErr } = await supabase
    .from("projects")
    .select("id, slug, title, is_published")
    .eq("is_published", true);

  if (pubErr) throw new Error(`Failed to check published projects: ${pubErr.message}`);
  console.log(`\nPublished projects remaining: ${publishedProjects.length}`);
  if (publishedProjects.length > 0) {
    console.error("Warning: Some projects are still published:", publishedProjects);
    await supabase.from("projects").update({ is_published: false }).neq("id", "00000000-0000-0000-0000-000000000000");
  } else {
    console.log("✓ Zero projects are currently published.");
  }

  // 2. Clients, Vault Messages & Storage Objects Sanitization
  console.log("\n--- 2. Purging Seeded & Mock Clients, Vault Messages, and Storage ---");
  const targetClientNames = [
    "Aethelgard Labs",
    "Mantis Cybernetics",
    "Syndicate Protocol",
    "Voxel Kinetics",
    "Hyperion Defense",
    "test client",
  ];

  for (const name of targetClientNames) {
    const { data: clients } = await supabase
      .from("clients")
      .select("id, name")
      .eq("name", name);

    if (!clients || clients.length === 0) {
      console.log(`- Client "${name}" not found.`);
      continue;
    }

    for (const client of clients) {
      console.log(`Processing client: "${client.name}" [${client.id}]`);

      // Find all vault messages with attachment paths
      const { data: messages } = await supabase
        .from("client_messages")
        .select("id, attachment_path")
        .eq("client_id", client.id);

      const storagePathsToDelete = [];
      if (messages) {
        for (const msg of messages) {
          if (msg.attachment_path) {
            storagePathsToDelete.push(msg.attachment_path);
          }
        }
      }

      // Also check client directory in storage
      const { data: clientFiles } = await supabase.storage
        .from("client-vault")
        .list(`clients/${client.id}`);

      if (clientFiles && clientFiles.length > 0) {
        for (const file of clientFiles) {
          storagePathsToDelete.push(`clients/${client.id}/${file.name}`);
        }
      }

      if (name.includes("Aethelgard")) {
        storagePathsToDelete.push("clients/aethelgard/specs-cover.png");
      }

      // Remove storage files if any found
      if (storagePathsToDelete.length > 0) {
        const uniquePaths = [...new Set(storagePathsToDelete)];
        console.log(`  Deleting storage objects:`, uniquePaths);
        const { error: stDelErr } = await supabase.storage
          .from("client-vault")
          .remove(uniquePaths);
        if (stDelErr) {
          console.warn(`  Warning removing storage objects:`, stDelErr.message);
        } else {
          console.log(`  ✓ Storage objects deleted successfully.`);
        }
      }

      // Delete client_messages explicitly
      const { error: msgDelErr } = await supabase
        .from("client_messages")
        .delete()
        .eq("client_id", client.id);
      if (msgDelErr) console.warn(`  Warning deleting messages:`, msgDelErr.message);
      else console.log(`  ✓ Vault messages deleted.`);

      // Delete client
      const { error: clientDelErr } = await supabase
        .from("clients")
        .delete()
        .eq("id", client.id);
      if (clientDelErr) console.error(`  Error deleting client:`, clientDelErr.message);
      else console.log(`  ✓ Client "${client.name}" deleted.`);
    }
  }

  // 3. Verify member_profiles and site_content are intact
  console.log("\n--- 3. Verifying Preserved Data ---");
  const { count: profileCount, error: profErr } = await supabase
    .from("member_profiles")
    .select("*", { count: "exact", head: true });
  if (profErr) throw profErr;
  console.log(`✓ Preserved member profiles count: ${profileCount}`);

  const { data: siteContents, error: scErr } = await supabase
    .from("site_content")
    .select("key");
  if (scErr) throw scErr;
  console.log(`✓ Preserved site_content keys (${siteContents.length}):`, siteContents.map((s) => s.key));

  console.log("\n============================================================");
  console.log("CONTENT SAFETY SANITIZATION COMPLETE");
  console.log("============================================================\n");
}

main().catch((err) => {
  console.error("Content safety error:", err);
  process.exit(1);
});
