#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";

const LIVE_URL = "https://neostudio-five.vercel.app";
const ADMIN_CODE = "NEO-XVC9XR-P5E4YCC6FE64QR81";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUTPUT_DIR = resolve(process.cwd(), "docs", "screenshots");

mkdirSync(OUTPUT_DIR, { recursive: true });

async function main() {
  console.log("Starting Live Screenshot Capture Suite for NeoStudio...");

  // 1. Get session token from live endpoint
  const loginRes = await fetch(`${LIVE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: ADMIN_CODE }),
  });

  const cookieHeader = loginRes.headers.get("set-cookie");
  const tokenMatch = cookieHeader?.match(/neo_session=([^;]+)/);
  const sessionToken = tokenMatch ? tokenMatch[1] : null;

  if (!sessionToken) {
    throw new Error("Failed to obtain live session token from " + LIVE_URL);
  }
  console.log("✓ Successfully authenticated with live production deployment.");

  // 2. Launch headless Edge with debugging port
  const port = 9222;
  const edgeProc = spawn(EDGE_PATH, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\edge-guide-profile`,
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

    async function setViewport(width, height, isMobile = false) {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: isMobile,
      });
      await new Promise((r) => setTimeout(r, 600));
    }

    async function capture(filename) {
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const dest = resolve(OUTPUT_DIR, filename);
      writeFileSync(dest, Buffer.from(shot.data, "base64"));
      console.log(`✓ Captured: ${filename}`);
    }

    async function evaluate(expression) {
      return await send("Runtime.evaluate", { expression, returnByValue: true });
    }

    // Set standard desktop viewport
    await setViewport(1440, 900);

    // --- SCREEN 1: Login Page (Clean) ---
    console.log("Capturing 01-login-screen.png...");
    await send("Network.clearBrowserCookies");
    await send("Page.navigate", { url: `${LIVE_URL}/login` });
    await new Promise((r) => setTimeout(r, 3500));
    await capture("01-login-screen.png");

    // --- SCREEN 2: Login Error State ---
    console.log("Capturing 02-login-error.png...");
    await evaluate(`
      const input = document.getElementById('access-code');
      input.value = 'NEO-WRONG1-INVALIDCODE999';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const form = document.querySelector('form');
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    `);
    await new Promise((r) => setTimeout(r, 2000));
    await capture("02-login-error.png");

    // --- Set Authentication Cookie for Protected Panel ---
    console.log("Setting authenticated session cookie...");
    await send("Network.setCookie", {
      name: "neo_session",
      value: sessionToken,
      domain: "neostudio-five.vercel.app",
      path: "/",
      secure: true,
      httpOnly: true,
    });

    // --- SCREEN 3: Panel Dashboard ---
    console.log("Capturing 03-panel-dashboard.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel` });
    await new Promise((r) => setTimeout(r, 3500));
    await capture("03-panel-dashboard.png");

    // --- SCREEN 4: Clients List ---
    console.log("Capturing 04-clients-list.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/clients` });
    await new Promise((r) => setTimeout(r, 3000));
    await capture("04-clients-list.png");

    // --- SCREEN 5: New Client Modal ---
    console.log("Capturing 05-new-client-modal.png...");
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('NEW CLIENT'));
      if (btn) btn.click();
    `);
    await new Promise((r) => setTimeout(r, 1000));
    await capture("05-new-client-modal.png");

    // Close modal by clicking Cancel
    await evaluate(`
      const cancelBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('CANCEL'));
      if (cancelBtn) cancelBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 500));

    // Get client id
    const clientsRes = await evaluate(`
      const link = document.querySelector('a[href^="/panel/clients/"]');
      link ? link.getAttribute('href') : null;
    `);
    const clientPath = clientsRes.result?.value || "/panel/clients/7e073089-1d5f-4838-ae77-d2e4431e6c9d";

    // --- SCREEN 6: Client Vault Desktop ---
    console.log(`Capturing 06-vault-desktop.png at ${clientPath}...`);
    await send("Page.navigate", { url: `${LIVE_URL}${clientPath}` });
    await new Promise((r) => setTimeout(r, 3500));
    await capture("06-vault-desktop.png");

    // --- SCREEN 7: Client Vault Mobile (375px) ---
    console.log("Capturing 07-vault-mobile.png...");
    await setViewport(375, 812, true);
    await new Promise((r) => setTimeout(r, 1000));
    await capture("07-vault-mobile.png");

    // Reset viewport to desktop
    await setViewport(1440, 900, false);

    // --- SCREEN 8: Portfolio List ---
    console.log("Capturing 08-portfolio-list.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/portfolio` });
    await new Promise((r) => setTimeout(r, 3000));
    await capture("08-portfolio-list.png");

    // Get project id
    const projectRes = await evaluate(`
      const link = document.querySelector('a[href^="/panel/portfolio/"]');
      link ? link.getAttribute('href') : null;
    `);
    const projectPath = projectRes.result?.value || "/panel/portfolio/30ba8e3f-181c-4790-8a54-dde6c949516a";

    // --- SCREEN 9: Project Editor (Metadata Tab) ---
    console.log(`Capturing 09-portfolio-editor-metadata.png at ${projectPath}...`);
    await send("Page.navigate", { url: `${LIVE_URL}${projectPath}` });
    await new Promise((r) => setTimeout(r, 3500));
    await capture("09-portfolio-editor-metadata.png");

    // --- SCREEN 10: Project Editor (Media Gallery Tab) ---
    console.log("Capturing 10-portfolio-editor-media.png...");
    await evaluate(`
      const tabs = Array.from(document.querySelectorAll('button'));
      const mediaTab = tabs.find(t => t.textContent.includes('MEDIA GALLERY'));
      if (mediaTab) mediaTab.click();
    `);
    await new Promise((r) => setTimeout(r, 1000));
    await capture("10-portfolio-editor-media.png");

    // --- SCREEN 11: Profile Editor ---
    console.log("Capturing 11-profile-editor.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/profile` });
    await new Promise((r) => setTimeout(r, 3000));
    await capture("11-profile-editor.png");

    // --- SCREEN 12: Public Team Page ---
    console.log("Capturing 12-public-team.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/team` });
    await new Promise((r) => setTimeout(r, 3500));
    await capture("12-public-team.png");

    // --- SCREEN 13: Site Content Editor ---
    console.log("Capturing 13-site-content-editor.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/content` });
    await new Promise((r) => setTimeout(r, 3000));
    await capture("13-site-content-editor.png");

    // --- SCREEN 14: Public Homepage ---
    console.log("Capturing 14-public-homepage.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/` });
    await new Promise((r) => setTimeout(r, 3500));
    await capture("14-public-homepage.png");

    // --- SCREEN 15: Admin Team Management Panel ---
    console.log("Capturing 15-admin-team-panel.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel/team` });
    await new Promise((r) => setTimeout(r, 3000));
    await capture("15-admin-team-panel.png");

    // --- SCREEN 16: Admin New Member Modal ---
    console.log("Capturing 16-admin-new-member-modal.png...");
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('ADD TEAM MEMBER'));
      if (btn) btn.click();
    `);
    await new Promise((r) => setTimeout(r, 1000));
    await capture("16-admin-new-member-modal.png");

    // --- SCREEN 17: Admin One-Time Code Reveal Modal ---
    console.log("Capturing 17-admin-code-reveal-modal.png...");
    await evaluate(`
      const nameInput = document.getElementById('new-member-name');
      if (nameInput) {
        nameInput.value = 'Aria Vance';
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const submitBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('ISSUE ACCESS CODE'));
      if (submitBtn) submitBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 3000));
    await capture("17-admin-code-reveal-modal.png");

    // Dismiss reveal modal
    await evaluate(`
      const dismissBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('I HAVE SAVED THIS CODE'));
      if (dismissBtn) dismissBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 1000));

    // --- SCREEN 18: Audit Log Feed on Panel Dashboard ---
    console.log("Capturing 18-panel-audit-log.png...");
    await send("Page.navigate", { url: `${LIVE_URL}/panel` });
    await new Promise((r) => setTimeout(r, 3000));
    await evaluate(`
      const el = document.querySelector('section:last-of-type');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await new Promise((r) => setTimeout(r, 500));
    await capture("18-panel-audit-log.png");

    ws.close();
    console.log("\nAll live screenshots captured successfully!");
  } finally {
    edgeProc.kill();
  }
}

main().catch((err) => {
  console.error("Fatal error during live capture:", err);
  process.exit(1);
});
