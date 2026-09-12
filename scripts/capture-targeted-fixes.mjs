#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { SignJWT } from "jose";

const LIVE_URL = "https://neostudio-five.vercel.app";
const SESSION_SECRET = "dQkosBNLBWnpZtgFG+jNbi7nWZ7wE97H+zKTi1oh/9k";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUTPUT_DIR = resolve(process.cwd(), "docs", "screenshots");

async function main() {
  console.log("Minting session JWT directly...");
  const sessionToken = await new SignJWT({
    sub: "e70bd073-3dfd-434c-9368-ad30779af1c1",
    tid: "9560fcc5-206f-436b-9f53-adcfe2f5c037",
    role: "admin",
    name: "Founding Admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(SESSION_SECRET));

  const port = 9222;
  const edgeProc = spawn(EDGE_PATH, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\edge-targeted-profile-2`,
  ]);

  await new Promise((r) => setTimeout(r, 2500));

  try {
    const targetRes = await fetch(`http://localhost:${port}/json/new?about:blank`, { method: "PUT" });
    const target = await targetRes.json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r));

    let msgId = 1;
    const send = (method, params = {}) =>
      new Promise((res, rej) => {
        const id = msgId++;
        const handler = (e) => {
          const d = JSON.parse(e.data);
          if (d.id === id) {
            ws.removeEventListener("message", handler);
            if (d.error) rej(d.error);
            else res(d.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Network.enable");
    await send("Page.enable");
    await send("Runtime.enable");

    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    async function capture(filename) {
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const dest = resolve(OUTPUT_DIR, filename);
      writeFileSync(dest, Buffer.from(shot.data, "base64"));
      console.log(`✓ Captured: ${filename}`);
    }

    async function evaluate(expression) {
      return await send("Runtime.evaluate", { expression, returnByValue: true });
    }

    // Authenticate
    await send("Network.setCookie", {
      name: "neo_session",
      value: sessionToken,
      domain: "neostudio-five.vercel.app",
      path: "/",
      secure: true,
      httpOnly: true,
    });

    // --- FIX 2: 10-portfolio-editor-media.png ---
    console.log("Navigating to project editor...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/portfolio/2c7d81f1-b622-419b-8d3f-23553e0bbb03` });
    await new Promise((r) => setTimeout(r, 3500));

    console.log("Clicking media gallery tab...");
    await evaluate(`
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent && b.textContent.includes('MEDIA & GALLERY'));
      if (btn) btn.click();
    `);
    await new Promise((r) => setTimeout(r, 1500));
    await capture("10-portfolio-editor-media.png");

    // --- FIX 3: 17-admin-code-reveal-modal.png ---
    console.log("Navigating to team admin panel...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/team` });
    await new Promise((r) => setTimeout(r, 3500));

    console.log("Clicking + ISSUE ACCESS CODE...");
    await evaluate(`
      const addBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('ISSUE ACCESS CODE'));
      if (addBtn) addBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 1000));

    console.log("Submitting member creation form...");
    await evaluate(`
      const nameInput = document.querySelector('input[placeholder*="Maya"]');
      if (nameInput) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(nameInput, 'Elena Vance');
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const genBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('GENERATE CODE'));
      if (genBtn) genBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 3500));
    await capture("17-admin-code-reveal-modal.png");

    ws.close();
    console.log("Refined captures completed successfully.");
  } finally {
    edgeProc.kill();
  }
}

main().catch((err) => {
  console.error("Error during targeted captures:", err);
  process.exit(1);
});
