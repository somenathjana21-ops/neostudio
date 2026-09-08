#!/usr/bin/env node
/**
 * NEOSTUDIO idempotent seed script.
 *
 * Seeds:
 * - 1 team ("NEOSTUDIO COLLECTIVE")
 * - 1 active admin member and profile (if not already existing)
 * - 3 showcase projects with media (web, identity, protocol) with alt text
 * - 2 client workspaces with vault messages (text, link, image, pinned)
 * - All 5 site_content keys (home.hero, home.intro, about.manifesto, contact.blurb, footer.cta)
 *
 * Idempotent: safe to run multiple times without duplicating or failing.
 * Usage: node scripts/seed.mjs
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
  console.log("NEOSTUDIO DATABASE SEED");
  console.log("============================================================\n");

  // 1. Team
  console.log("Checking team...");
  let teamId;
  const { data: existingTeams, error: teamFetchErr } = await supabase
    .from("teams")
    .select("id, name, slug")
    .limit(1);

  if (teamFetchErr) throw new Error(`Failed to fetch teams: ${teamFetchErr.message}`);

  if (existingTeams && existingTeams.length > 0) {
    teamId = existingTeams[0].id;
    console.log(`✓ Using existing team: ${existingTeams[0].name} (${existingTeams[0].slug}) [${teamId}]`);
  } else {
    const { data: newTeam, error: teamInsertErr } = await supabase
      .from("teams")
      .insert({
        name: "NEOSTUDIO COLLECTIVE",
        slug: "neostudio",
      })
      .select()
      .single();

    if (teamInsertErr) throw new Error(`Failed to create team: ${teamInsertErr.message}`);
    teamId = newTeam.id;
    console.log(`✓ Created team: ${newTeam.name} (${newTeam.slug}) [${teamId}]`);
  }

  // 2. Member & Profile
  console.log("\nChecking members...");
  let adminId;
  const { data: existingMembers, error: memFetchErr } = await supabase
    .from("members")
    .select("id, display_name, role, code_prefix")
    .eq("team_id", teamId)
    .eq("role", "admin")
    .eq("is_active", true)
    .limit(1);

  if (memFetchErr) throw new Error(`Failed to fetch members: ${memFetchErr.message}`);

  if (existingMembers && existingMembers.length > 0) {
    adminId = existingMembers[0].id;
    console.log(`✓ Using existing admin member: ${existingMembers[0].display_name} [${adminId}]`);
  } else {
    const prefix = randomCrockford(6);
    const secret = randomCrockford(16);
    const fullCode = `NEO-${prefix}-${secret}`;
    const salt = bcrypt.genSaltSync(12);
    const hash = bcrypt.hashSync(secret, salt);

    const { data: newMember, error: memInsertErr } = await supabase
      .from("members")
      .insert({
        team_id: teamId,
        display_name: "Kaelen Voss",
        role: "admin",
        code_prefix: prefix,
        code_hash: hash,
        is_active: true,
      })
      .select()
      .single();

    if (memInsertErr) throw new Error(`Failed to create admin member: ${memInsertErr.message}`);
    adminId = newMember.id;
    console.log(`✓ Created seed admin member: ${newMember.display_name} [${adminId}]`);
    console.log(`  ACCESS CODE (shown once): ${fullCode}`);
  }


  // Ensure member profile
  const { data: existingProfile } = await supabase
    .from("member_profiles")
    .select("member_id")
    .eq("member_id", adminId)
    .single();

  if (!existingProfile) {
    const { error: profileErr } = await supabase.from("member_profiles").insert({
      member_id: adminId,
      headline: "Principal Creative Technologist & Founder",
      bio: "Ex-creative technologist directing experimental web architecture, brutalist systems, and zero-compromise interfaces.",
      skills: ["Creative Direction", "Next.js", "WebGL", "Brand Architecture", "Cryptography"],
      socials: {
        twitter: "@kaelenvoss",
        github: "neostudio",
        telegram: "@kaelen",
      },
      is_public: true,
      sort_order: 1,
    });
    if (profileErr) console.warn("Notice: profile insert warning:", profileErr.message);
    else console.log("✓ Created member profile for admin");
  } else {
    console.log("✓ Member profile already exists");
  }

  // 3. Projects & Media
  console.log("\nSeeding showcase projects & media...");
  const projectsToSeed = [
    {
      slug: "hyper-ledger",
      title: "HYPERLEDGER PROTOCOL",
      subtitle: "Decentralized Settlement Engine",
      summary:
        "A high-throughput zero-knowledge settlement protocol engineered for ultra-low latency transaction clearing across institutional validator nodes.",
      body_md: `## The Objective

Design and engineer an unapologetic terminal interface and protocol dashboard for real-time validation across 12 distributed node clusters.

## The Architecture

- Zero-knowledge proof verification pipeline
- Hardware-accelerated canvas for 60fps graph rendering
- Custom monospace tabular data hierarchy
- Real-time Byzantine fault telemetry and status indicators

## Delivery

Complete UI engineering, WebGL rendering pipeline, and brand design language deployed to production.`,
      category: "protocol",
      tags: ["Protocol", "Zero-Knowledge", "Rust", "TypeScript"],
      cover_url:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80",
      accent: "acid",
      client_name: "Hyperledger Foundation",
      year: 2026,
      role: "Protocol Architecture & UI Engineering",
      external_url: "https://hyperledger.example.com",
      is_published: true,
      is_featured: true,
      sort_order: 1,
      media: [
        {
          storage_path: "portfolio/projects/hyper-ledger/terminal-dashboard.png",
          public_url:
            "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80",
          alt_text:
            "Hyperledger high-throughput real-time settlement dashboard interface with tabular telemetry",
          caption: "Institutional settlement terminal at 4K resolution",
          kind: "image",
          width: 1600,
          height: 900,
          sort_order: 1,
        },
        {
          storage_path: "portfolio/projects/hyper-ledger/cluster-telemetry.png",
          public_url:
            "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1600&auto=format&fit=crop&q=80",
          alt_text:
            "Cluster telemetry node distribution map with high-contrast acid accents and latency gauges",
          caption: "Global node latency heat map and Byzantine consensus health",
          kind: "image",
          width: 1600,
          height: 900,
          sort_order: 2,
        },
      ],
    },
    {
      slug: "synth-kinetics",
      title: "SYNTH KINETICS",
      subtitle: "Autonomous Robotics Identity & Design Language",
      summary:
        "Visual identity, mechanical iconography, and design systems for industrial autonomous robotics and bipedal automation.",
      body_md: `## The Challenge

Create a radical visual language for a robotics lab developing next-generation bipedal automation. Moving decisively away from sterile corporate tech tropes toward high-torque industrial brutalism.

## Industrial Typography & Markings

Custom stenciled letterforms, laser-etched chassis markings, and high-visibility danger-acid accents for heavy manufacturing environments.

## Results

Full identity guidelines, physical chassis badging specs, and interactive control portal.`,
      category: "identity",
      tags: ["Identity", "Industrial", "Motion System", "Typography"],
      cover_url:
        "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80",
      accent: "electric",
      client_name: "Synth Robotics Corp",
      year: 2025,
      role: "Brand Architecture & Industrial Design",
      external_url: "https://synthkinetics.example.com",
      is_published: true,
      is_featured: true,
      sort_order: 2,
      media: [
        {
          storage_path: "portfolio/projects/synth-kinetics/identity-system.png",
          public_url:
            "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80",
          alt_text:
            "Industrial robotics typography, warning decals, and laser-etched badge specifications",
          caption: "Chassis iconography and vector specifications",
          kind: "image",
          width: 1600,
          height: 900,
          sort_order: 1,
        },
        {
          storage_path: "portfolio/projects/synth-kinetics/prototype-unit.png",
          public_url:
            "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1600&auto=format&fit=crop&q=80",
          alt_text:
            "Bipedal autonomous unit field prototype during high-speed motion calibration",
          caption: "Field prototype unit undergoing actuator load tests",
          kind: "image",
          width: 1600,
          height: 900,
          sort_order: 2,
        },
      ],
    },
    {
      slug: "orbital-archive",
      title: "ORBITAL ARCHIVE",
      subtitle: "Deep-Space Telemetry Browser",
      summary:
        "An exploratory web application mapping satellite constellations and orbital debris in real-time hardware-accelerated 3D.",
      body_md: `## Deep-Space Telemetry

Interactive spatial catalog tracking over 10,000 artificial orbital objects in low Earth orbit with sub-millisecond filtering.

## Technological Implementation

- WebGL shaders and vector point cloud rendering
- Ephemeris calculation engine running in background workers
- Monospace raw telemetry tables formatted for rapid astronomical queries
- Keyboard-driven orbital inclination and trajectory inspection`,
      category: "web",
      tags: ["WebGL", "Data Visualization", "Three.js", "Web App"],
      cover_url:
        "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600&auto=format&fit=crop&q=80",
      accent: "flame",
      client_name: "Orbital Dynamics Lab",
      year: 2026,
      role: "Lead Interactive Engineering",
      external_url: "https://orbital.example.com",
      is_published: true,
      is_featured: false,
      sort_order: 3,
      media: [
        {
          storage_path: "portfolio/projects/orbital-archive/point-cloud.png",
          public_url:
            "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600&auto=format&fit=crop&q=80",
          alt_text:
            "Interactive 3D point cloud visualization of low Earth orbit debris constellations",
          caption: "Real-time orbital point cloud rendered via WebGL at 60 FPS",
          kind: "image",
          width: 1600,
          height: 900,
          sort_order: 1,
        },
        {
          storage_path: "portfolio/projects/orbital-archive/telemetry-matrix.png",
          public_url:
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80",
          alt_text:
            "Ephemeris coordinate table and collision probability matrix with tabular numbers",
          caption: "High-density ephemeris coordinate matrix",
          kind: "image",
          width: 1600,
          height: 900,
          sort_order: 2,
        },
      ],
    },
  ];

  for (const p of projectsToSeed) {
    let projectId;
    const { data: existingProject } = await supabase
      .from("projects")
      .select("id, slug, title")
      .eq("slug", p.slug)
      .single();

    if (existingProject) {
      projectId = existingProject.id;
      // Update core fields to ensure fresh, complete state
      await supabase
        .from("projects")
        .update({
          team_id: teamId,
          title: p.title,
          subtitle: p.subtitle,
          summary: p.summary,
          body_md: p.body_md,
          category: p.category,
          tags: p.tags,
          cover_url: p.cover_url,
          accent: p.accent,
          client_name: p.client_name,
          year: p.year,
          role: p.role,
          external_url: p.external_url,
          is_published: p.is_published,
          is_featured: p.is_featured,
          sort_order: p.sort_order,
          updated_at: new Date().toISOString(),
        })
        .eq("id", projectId);
      console.log(`✓ Project updated: ${p.title} (${p.slug})`);
    } else {
      const { data: insertedProject, error: pInsertErr } = await supabase
        .from("projects")
        .insert({
          team_id: teamId,
          slug: p.slug,
          title: p.title,
          subtitle: p.subtitle,
          summary: p.summary,
          body_md: p.body_md,
          category: p.category,
          tags: p.tags,
          cover_url: p.cover_url,
          accent: p.accent,
          client_name: p.client_name,
          year: p.year,
          role: p.role,
          external_url: p.external_url,
          is_published: p.is_published,
          is_featured: p.is_featured,
          sort_order: p.sort_order,
          created_by: adminId,
        })
        .select()
        .single();

      if (pInsertErr) throw new Error(`Failed to insert project ${p.slug}: ${pInsertErr.message}`);
      projectId = insertedProject.id;
      console.log(`✓ Project created: ${p.title} (${p.slug})`);
    }

    // Seed Media
    const { data: existingMedia } = await supabase
      .from("project_media")
      .select("id")
      .eq("project_id", projectId);

    if (!existingMedia || existingMedia.length === 0) {
      for (const m of p.media) {
        const { error: mErr } = await supabase.from("project_media").insert({
          project_id: projectId,
          storage_path: m.storage_path,
          public_url: m.public_url,
          alt_text: m.alt_text,
          caption: m.caption,
          kind: m.kind,
          width: m.width,
          height: m.height,
          sort_order: m.sort_order,
        });
        if (mErr) console.warn(`Notice: media insert warning (${m.storage_path}):`, mErr.message);
      }
      console.log(`  ✓ Inserted ${p.media.length} media items for ${p.slug}`);
    } else {
      console.log(`  ✓ ${existingMedia.length} media items already exist for ${p.slug}`);
    }
  }

  // 4. Clients with Vault Messages
  console.log("\nSeeding client workspaces & vault messages...");
  const clientsToSeed = [
    {
      name: "Aethelgard Labs",
      company: "Aethelgard Systems AG",
      contact_email: "research@aethelgard.systems",
      status: "active",
      accent_color: "acid",
      notes: "Series B quantum hardware company. Q3 flagship redesign and interactive dashboard.",
      messages: [
        {
          kind: "text",
          body: "Kickoff review completed with executive engineering team. Core deliverable schedule locked for mid-October.",
          is_pinned: false,
        },
        {
          kind: "link",
          body: "https://specs.aethelgard.internal/v2/quantum-architecture",
          is_pinned: false,
        },
        {
          kind: "image",
          body: "Pinned initial architecture diagram received from CTO.",
          attachment_path: "clients/aethelgard/specs-cover.png",
          attachment_name: "specs-cover.png",
          attachment_mime: "image/png",
          attachment_size: 1048576,
          is_pinned: true,
        },
        {
          kind: "text",
          body: "IMPORTANT: Primary deadline for staging build verification is Friday October 24th.",
          is_pinned: true,
        },
      ],
    },
    {
      name: "Mantis Cybernetics",
      company: "Mantis Bio-Augmentation Inc.",
      contact_email: "contact@mantis.bio",
      status: "lead",
      accent_color: "electric",
      notes: "Inbound lead from Tokyo summit. Exploring neural interface visual identity and control panel.",
      messages: [
        {
          kind: "text",
          body: "Initial discovery call scheduled for Tuesday 14:00 UTC with lead neuroscientists.",
          is_pinned: false,
        },
        {
          kind: "link",
          body: "https://github.com/mantis-neural/interface-specs",
          is_pinned: false,
        },
        {
          kind: "text",
          body: "Follow-up sent with preliminary scope estimate, sprint roadmap, and team allocation.",
          is_pinned: true,
        },
      ],
    },
  ];

  for (const c of clientsToSeed) {
    let clientId;
    const { data: existingClient } = await supabase
      .from("clients")
      .select("id, name, company")
      .eq("team_id", teamId)
      .eq("name", c.name)
      .single();

    if (existingClient) {
      clientId = existingClient.id;
      await supabase
        .from("clients")
        .update({
          company: c.company,
          contact_email: c.contact_email,
          status: c.status,
          accent_color: c.accent_color,
          notes: c.notes,
          updated_at: new Date().toISOString(),
        })
        .eq("id", clientId);
      console.log(`✓ Client updated: ${c.name} [${clientId}]`);
    } else {
      const { data: insertedClient, error: cInsertErr } = await supabase
        .from("clients")
        .insert({
          team_id: teamId,
          name: c.name,
          company: c.company,
          contact_email: c.contact_email,
          status: c.status,
          accent_color: c.accent_color,
          notes: c.notes,
          created_by: adminId,
        })
        .select()
        .single();

      if (cInsertErr) throw new Error(`Failed to insert client ${c.name}: ${cInsertErr.message}`);
      clientId = insertedClient.id;
      console.log(`✓ Client created: ${c.name} [${clientId}]`);
    }

    // Seed vault messages
    const { data: existingMessages } = await supabase
      .from("client_messages")
      .select("id")
      .eq("client_id", clientId);

    if (!existingMessages || existingMessages.length === 0) {
      for (const m of c.messages) {
        const { error: msgErr } = await supabase.from("client_messages").insert({
          client_id: clientId,
          member_id: adminId,
          kind: m.kind,
          body: m.body,
          attachment_path: m.attachment_path || null,
          attachment_name: m.attachment_name || null,
          attachment_mime: m.attachment_mime || null,
          attachment_size: m.attachment_size || null,
          is_pinned: m.is_pinned,
        });
        if (msgErr) console.warn(`Notice: message insert warning:`, msgErr.message);
      }
      console.log(`  ✓ Inserted ${c.messages.length} vault messages for ${c.name}`);
    } else {
      console.log(`  ✓ ${existingMessages.length} vault messages already exist for ${c.name}`);
    }
  }

  // 5. Site Content
  console.log("\nSeeding editable site_content keys...");
  const contentEntries = [
    {
      key: "home.hero",
      value: {
        line1: "NEO",
        line2: "STUDIO",
        line3: "COLLECTIVE",
        sticker: "AVAILABLE FOR PROJECTS",
        metaLabel: "EST. 2026 // GLOBAL ASYNC",
      },
    },
    {
      key: "home.intro",
      value: {
        paragraph:
          "We are an autonomous collective of engineers and designers. We build loud, uncompromising digital flagships for clients who reject the template.",
        highlights: ["autonomous collective", "loud, uncompromising", "reject the template"],
      },
    },
    {
      key: "about.manifesto",
      value: {
        title: "THE NEO MANIFESTO",
        body: "The web got timid. Generic SaaS cards, muted pastels, and identical heroes turned digital culture into wallpaper. We operate with scale jumps, raw ink borders, offset shadows, and high-voltage contrast. Good design should command attention within two seconds.",
      },
    },
    {
      key: "contact.blurb",
      value: {
        email: "hello@neostudio.dev",
        location: "Berlin / Tokyo / Remote",
        telegram: "@neostudio",
        twitter: "@neostudio",
        github: "neostudio",
      },
    },
    {
      key: "footer.cta",
      value: {
        headline: "START A REVOLUTION",
        subheading: "Have a project that refuses to be boring? Let's build something loud.",
        buttonText: "INITIATE PROJECT",
        year: "2026",
      },
    },
  ];

  for (const item of contentEntries) {
    const { error: contentErr } = await supabase.from("site_content").upsert(
      {
        key: item.key,
        value: item.value,
        updated_by: adminId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (contentErr) throw new Error(`Failed to upsert site_content ${item.key}: ${contentErr.message}`);
    console.log(`✓ Upserted site_content: ${item.key}`);
  }

  console.log("\n============================================================");
  console.log("SEEDING COMPLETED SUCCESSFULLY");
  console.log("============================================================\n");
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
