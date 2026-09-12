#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";

const LIVE_URL = "https://neostudio-five.vercel.app";
const ADMIN_CODE = "NEO-11WVXD-CZPS9WH8XTKKGHQX";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUTPUT_DIR = resolve(process.cwd(), "docs", "screenshots");

async function main() {
  console.log("Authenticating against live deployment...");
  const loginRes = await fetch(`${LIVE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: ADMIN_CODE }),
  });
  const cookieHeader = loginRes.headers.get("set-cookie");
  const sessionToken = cookieHeader?.match(/neo_session=([^;]+)/)?.[1];
  if (!sessionToken) throw new Error("Could not log in: " + cookieHeader);

  const port = 9222;
  const edgeProc = spawn(EDGE_PATH, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\edge-media-reveal-profile`,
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

    // Set cookie
    await send("Network.setCookie", {
      name: "neo_session",
      value: sessionToken,
      domain: "neostudio-five.vercel.app",
      path: "/",
      secure: true,
      httpOnly: true,
    });

    // 1. Capture 10-portfolio-editor-media.png
    console.log("Navigating to project editor...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/portfolio/2c7d81f1-b622-419b-8d3f-23553e0bbb03` });
    await new Promise((r) => setTimeout(r, 3500));

    console.log("Switching to Media Gallery tab...");
    await evaluate(`
      const tabs = Array.from(document.querySelectorAll('button'));
      const mediaTab = tabs.find(t => t.textContent && t.textContent.includes('MEDIA & GALLERY'));
      if (mediaTab) mediaTab.click();
    `);
    await new Promise((r) => setTimeout(r, 1500));
    await capture("10-portfolio-editor-media.png");

    // 2. Capture 17-admin-code-reveal-modal.png
    console.log("Navigating to team page...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/team` });
    await new Promise((r) => setTimeout(r, 3500));

    console.log("Clicking + ISSUE ACCESS CODE...");
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('ISSUE ACCESS CODE'));
      if (btn) btn.click();
    `);
    await new Promise((r) => setTimeout(r, 1000));

    console.log("Filling name and submitting...");
    await evaluate(`
      const input = document.querySelector('input[placeholder*="Maya"]');
      if (input) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(input, "Mateo Silva (Visual Design)");
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const submitBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('GENERATE CODE'));
      if (submitBtn) submitBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 4000));
    await capture("17-admin-code-reveal-modal.png");

    ws.close();
    console.log("Screenshots captured successfully.");
  } finally {
    edgeProc.kill();
  }
}

main().catch((err) => {
  console.error("Capture error:", err);
  process.exit(1);
});
