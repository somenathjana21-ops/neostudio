#!/usr/bin/env node
/**
 * Captures authenticated screenshots of /panel and /panel/clients at 1440, 768, 375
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
const artifactDir = "C:\\Users\\somen\\.gemini\\antigravity\\brain\\d29f6b7e-c410-4a71-a84c-8dbd3de4b5a9";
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

  // 2. Ensure at least two sample clients exist for realistic screenshots
  const sampleClients = [
    {
      team_id: adminMember.team_id,
      name: "Syndicate Protocol",
      company: "Syndicate Labs",
      contact_email: "ops@syndicate.xyz",
      status: "active",
      accent_color: "acid",
      notes: "DeFi yield flagship and brand identity redesign.",
      created_by: adminMember.id,
    },
    {
      team_id: adminMember.team_id,
      name: "Voxel Kinetics",
      company: "Voxel Studio Inc",
      contact_email: "hello@voxel.run",
      status: "lead",
      accent_color: "flare",
      notes: "Interactive 3D configurator and brand portfolio.",
      created_by: adminMember.id,
    },
    {
      team_id: adminMember.team_id,
      name: "Hyperion Defense",
      company: "Hyperion AI",
      contact_email: "sec@hyperion.ai",
      status: "paused",
      accent_color: "electric",
      notes: "Autonomous agent audit dashboard.",
      created_by: adminMember.id,
    },
  ];

  for (const c of sampleClients) {
    const checkRes = await fetch(`${supabaseUrl}/rest/v1/clients?name=eq.${encodeURIComponent(c.name)}`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    const existing = await checkRes.json();
    if (!existing.length) {
      await fetch(`${supabaseUrl}/rest/v1/clients`, {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(c),
      });
    }
  }

  // 3. Launch Edge in headless remote debugging mode
  const port = 9222;
  const edgeProc = spawn(edgePath, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\edge-cdp-profile`,
  ]);

  await new Promise((r) => setTimeout(r, 2500));

  try {
    // Open target page via CDP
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

    // Set cookie
    await send("Network.setCookie", {
      name: "neo_session",
      value: token,
      domain: "localhost",
      path: "/",
      httpOnly: true,
    });

    const routes = [
      { path: "/panel", baseName: "panel" },
      { path: "/panel/clients", baseName: "clients" },
    ];
    const widths = [1440, 768, 375];

    for (const route of routes) {
      console.log(`Navigating to http://localhost:3000${route.path}...`);
      await send("Page.navigate", { url: `http://localhost:3000${route.path}` });
      await new Promise((r) => setTimeout(r, 2000));

      for (const w of widths) {
        await send("Emulation.setDeviceMetricsOverride", {
          width: w,
          height: 1200,
          deviceScaleFactor: 1,
          mobile: w <= 768,
        });
        await new Promise((r) => setTimeout(r, 500));

        const screenshot = await send("Page.captureScreenshot", { format: "png" });
        const filePath = resolve(artifactDir, `${route.baseName}-${w}.png`);
        writeFileSync(filePath, Buffer.from(screenshot.data, "base64"));
        console.log(`Saved screenshot: ${route.baseName}-${w}.png`);
      }
    }

    ws.close();
  } finally {
    edgeProc.kill();
  }

  console.log("All panel screenshots captured successfully.");
}

main().catch((e) => {
  console.error("Screenshot capture failed:", e);
  process.exit(1);
});
