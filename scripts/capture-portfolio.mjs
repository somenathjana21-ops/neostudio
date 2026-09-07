#!/usr/bin/env node
/**
 * Captures authenticated screenshots of /panel/portfolio at 1440, 768, 375
 * using Chrome DevTools Protocol over Edge.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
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

const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseUrl = env.SUPABASE_URL;
const sessionSecret = env.SESSION_SECRET;
const artifactDir = process.env.ARTIFACT_DIR || "C:\\Users\\somen\\.gemini\\antigravity\\brain\\0000a299-562f-4891-af23-4eea5178c535";
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

async function main() {
  // 1. Get admin member and mint session token
  const memRes = await fetch(`${supabaseUrl}/rest/v1/members?role=eq.admin&limit=1`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  const members = await memRes.json();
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

  // 2. Ensure realistic sample projects exist
  const existingRes = await fetch(`${supabaseUrl}/rest/v1/projects?limit=3`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  const existing = await existingRes.json();

  if (existing.length === 0) {
    const samples = [
      {
        team_id: adminMember.team_id,
        title: "SYNDICATE PROTOCOL",
        slug: "syndicate-protocol",
        subtitle: "Decentralized Liquidity Matrix & Design System",
        summary: "Brand identity, WebGL dashboard, and tokenomic visualization for an autonomous liquidity hub.",
        category: "protocol",
        accent: "acid",
        is_published: true,
        is_featured: true,
        sort_order: 0,
        tags: ["DeFi", "Identity", "WebGL"],
        client_name: "Syndicate Labs",
        year: 2026,
      },
      {
        team_id: adminMember.team_id,
        title: "KINETIC HYPERDRIVE",
        slug: "kinetic-hyperdrive",
        subtitle: "Next-Gen Audio Engine & Hardware Interface",
        summary: "Physical computing UI, packaging architecture, and interactive sound synthesizer.",
        category: "identity",
        accent: "flare",
        is_published: true,
        is_featured: false,
        sort_order: 1,
        tags: ["Hardware", "Packaging", "Sound"],
        client_name: "Kinetic Research",
        year: 2025,
      },
      {
        team_id: adminMember.team_id,
        title: "AURA ARTIFICIAL",
        slug: "aura-artificial",
        subtitle: "Generative Fashion Archive & Runway System",
        summary: "Real-time algorithmic couture showcase featuring 3D avatar renders and lookbooks.",
        category: "web",
        accent: "bubble",
        is_published: false,
        is_featured: false,
        sort_order: 2,
        tags: ["Fashion", "3D", "Next.js"],
        client_name: "Aura Paris",
        year: 2026,
      },
    ];

    for (const p of samples) {
      await fetch(`${supabaseUrl}/rest/v1/projects`, {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(p),
      });
    }
  }

  // 3. Launch Edge in headless remote debugging mode
  const port = 9225;
  const edgeProc = spawn(edgePath, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\edge-portfolio-profile`,
  ]);

  await new Promise((r) => setTimeout(r, 2500));

  try {
    const targetRes = await fetch(`http://localhost:${port}/json/new?about:blank`, { method: "PUT" });
    const target = await targetRes.json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);

    await new Promise((resolve) => ws.addEventListener("open", resolve));

    let msgId = 1;
    const send = (method, params = {}) =>
      new Promise((resolve) => {
        const id = msgId++;
        const handler = (event) => {
          const data = JSON.parse(event.data);
          if (data.id === id) {
            ws.removeEventListener("message", handler);
            resolve(data.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Network.enable");
    await send("Page.enable");

    // Set auth cookie
    await send("Network.setCookie", {
      name: "neo_session",
      value: token,
      domain: "localhost",
      path: "/",
      httpOnly: true,
    });

    const portfolioUrl = "http://localhost:3000/panel/portfolio";
    console.log(`Navigating to ${portfolioUrl}...`);
    await send("Page.navigate", { url: portfolioUrl });
    await new Promise((r) => setTimeout(r, 2500));

    const widths = [1440, 768, 375];

    for (const w of widths) {
      await send("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: 1200,
        deviceScaleFactor: 1,
        mobile: w <= 768,
      });
      await new Promise((r) => setTimeout(r, 600));

      const screenshot = await send("Page.captureScreenshot", { format: "png" });
      const filePath = resolve(artifactDir, `portfolio-${w}.png`);
      writeFileSync(filePath, Buffer.from(screenshot.data, "base64"));
      console.log(`Saved screenshot: portfolio-${w}.png`);
    }

    ws.close();
  } finally {
    edgeProc.kill();
  }

  console.log("All Portfolio Admin screenshots captured successfully.");
}

main().catch((e) => {
  console.error("Screenshot capture failed:", e);
  process.exit(1);
});
