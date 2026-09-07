#!/usr/bin/env node
/**
 * Captures screenshots of public routes:
 * / (1440, 768, 375), /work (1440), /team (1440), /contact (1440)
 * using Chrome DevTools Protocol over Edge.
 */

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";

const artifactDir = "C:\\Users\\somen\\.gemini\\antigravity\\brain\\0000a299-562f-4891-af23-4eea5178c535";
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const siteUrl = "http://localhost:3000";

async function main() {
  console.log("Launching headless Edge for public screenshots...");
  const port = 9225;
  const edgeProcess = spawn(edgePath, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    `--user-data-dir=${process.env.TEMP}\\edge_profile_pub_${Date.now()}`,
    "about:blank",
  ]);

  await new Promise((r) => setTimeout(r, 2000));

  try {
    const vRes = await fetch(`http://127.0.0.1:${port}/json/version`);
    const vData = await vRes.json();
    const wsUrl = vData.webSocketDebuggerUrl;

    const WebSocketModule = await import("ws").catch(() => null);
    const WebSocket = globalThis.WebSocket || WebSocketModule?.default;

    if (!WebSocket) {
      console.log("Node WebSocket available via global");
    }

    const ws = new WebSocket(wsUrl);
    await new Promise((r) => (ws.onopen = r));

    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    function send(method, params = {}) {
      const id = msgId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });

    function sendSession(method, params = {}) {
      const id = msgId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, sessionId, method, params }));
      });
    }

    await sendSession("Page.enable");
    await sendSession("DOM.enable");

    const captures = [
      { route: "/", name: "home-1440.png", w: 1440, h: 900, scale: 1 },
      { route: "/", name: "home-768.png", w: 768, h: 1024, scale: 2 },
      { route: "/", name: "home-375.png", w: 375, h: 812, scale: 2 },
      { route: "/work", name: "work-1440.png", w: 1440, h: 900, scale: 1 },
      { route: "/team", name: "team-1440.png", w: 1440, h: 900, scale: 1 },
      { route: "/contact", name: "contact-1440.png", w: 1440, h: 900, scale: 1 },
    ];

    for (const item of captures) {
      console.log(`Navigating to ${item.route} at ${item.w}x${item.h}...`);
      await sendSession("Emulation.setDeviceMetricsOverride", {
        width: item.w,
        height: item.h,
        deviceScaleFactor: item.scale,
        mobile: item.w < 768,
      });

      await sendSession("Page.navigate", { url: `${siteUrl}${item.route}` });
      await new Promise((r) => setTimeout(r, 2000));

      const { data } = await sendSession("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
      });

      const outPath = resolve(artifactDir, item.name);
      writeFileSync(outPath, Buffer.from(data, "base64"));
      console.log(`Saved screenshot to ${outPath}`);
    }

    ws.close();
  } finally {
    edgeProcess.kill();
    console.log("Headless Edge terminated.");
  }
}

main().catch((err) => {
  console.error("Capture failed:", err);
  process.exit(1);
});
