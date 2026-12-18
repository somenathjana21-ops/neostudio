#!/usr/bin/env node
/**
 * Design Overhaul Phase 7 — Full-Matrix & Regression QA Captures.
 *
 * Runs against a Next.js production build (default http://localhost:3001).
 * Writes screenshots + qa-results.json to docs/screenshots/design-overhaul-phase7/.
 *
 * Usage: node scripts/capture-phase7.mjs [siteUrl]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { SignJWT } from "jose";

const siteUrl = process.argv[2] ?? "http://localhost:3001";
const outDir = resolve("docs/screenshots/design-overhaul-phase7");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const port = 9237;

mkdirSync(outDir, { recursive: true });

function readEnvLocal() {
  const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    let value = trimmed.slice(eq + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[trimmed.slice(0, eq).trim()] = value;
  }
  return env;
}

const env = readEnvLocal();
if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.SESSION_SECRET) {
  throw new Error("Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or SESSION_SECRET");
}

const qa = {
  date: "2026-12-18",
  publicRoutes: {},
  fontIsolation: {},
  caseStudyLightbox: null,
  reducedMotion: {},
  brutalistRegression: {},
  loginDiff: null,
  panelDiff: null,
  smallTargets: {},
  consoleErrors: [],
  consoleErrorsRaw: [],
  pageErrors: [],
};

function save(name, data) {
  writeFileSync(resolve(outDir, name), Buffer.from(data, "base64"));
  console.log(`  saved ${name}`);
}

async function mintEphemeralAdminSessionCookie() {
  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/members?role=eq.admin&is_active=eq.true&select=id,team_id,role,display_name&limit=1`,
    {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
    },
  );
  if (!res.ok) throw new Error(`Failed to read admin member for panel QA: ${res.status}`);
  const rows = await res.json();
  const admin = rows[0];
  if (!admin) throw new Error("No active admin member found for panel QA");

  return new SignJWT({
    sub: admin.id,
    tid: admin.team_id,
    role: admin.role,
    name: admin.display_name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(new TextEncoder().encode(env.SESSION_SECRET));
}

async function main() {
  console.log("Launching headless Edge for Phase 7 QA...");
  const edgeProcess = spawn(edgePath, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    `--user-data-dir=${process.env.TEMP}\\edge_profile_phase7_${Date.now()}`,
    "about:blank",
  ]);

  await new Promise((r) => setTimeout(r, 2500));

  try {
    const versionRes = await fetch(`http://127.0.0.1:${port}/json/version`);
    const version = await versionRes.json();
    const ws = new globalThis.WebSocket(version.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));

    let msgId = 1;
    const pending = new Map();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve: res, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(msg.error);
        else res(msg.result);
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
        qa.consoleErrors.push(
          msg.params.args?.map((a) => a.value ?? a.description).join(" "),
        );
      } else if (msg.method === "Runtime.exceptionThrown") {
        const details = msg.params.exceptionDetails;
        qa.consoleErrors.push(
          details?.exception?.description ?? details?.text ?? "exception",
        );
      }
    };

    function send(method, params = {}) {
      const id = msgId++;
      return new Promise((res, rej) => {
        pending.set(id, { resolve: res, reject: rej });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", {
      targetId,
      flatten: true,
    });

    function sendSession(method, params = {}, timeoutMs = 25000) {
      const id = msgId++;
      return new Promise((res, rej) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          rej(new Error(`CDP timeout (${Math.round(timeoutMs / 1000)}s) on ${method}`));
        }, timeoutMs);
        pending.set(id, {
          resolve: (v) => {
            clearTimeout(timer);
            res(v);
          },
          reject: (e) => {
            clearTimeout(timer);
            rej(e);
          },
        });
        ws.send(JSON.stringify({ id, sessionId, method, params }));
      });
    }

    async function evaluate(expression) {
      const r = await sendSession("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      return r.result?.value;
    }

    async function settle(ms = 1000) {
      await new Promise((r) => setTimeout(r, ms));
    }

    async function setViewport(width, height, scale = 1) {
      await sendSession("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: scale,
        mobile: width < 768,
      });
    }

    async function waitForImages(fullPage = false) {
      await evaluate(`new Promise((resolve) => {
        const scope = Array.from(document.images).filter((image) => {
          const rect = image.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return false;
          return ${fullPage ? "true" : "rect.bottom > 0 && rect.top < innerHeight"};
        });
        const pending = scope.filter((image) => !image.complete);
        if (pending.length === 0) return resolve();
        let remaining = pending.length;
        const finish = () => {
          remaining -= 1;
          if (remaining <= 0) resolve();
        };
        pending.forEach((image) => {
          image.addEventListener("load", finish, { once: true });
          image.addEventListener("error", finish, { once: true });
          image.loading = "eager";
          const src = image.currentSrc || image.src;
          if (src) image.src = src;
        });
        setTimeout(resolve, 8000);
      })`);
      await evaluate(`Promise.race([
        Promise.all(
          Array.from(document.images)
            .filter((img) => img.complete && img.naturalWidth > 0 && typeof img.decode === "function")
            .map((img) => img.decode().catch(() => {})),
        ),
        new Promise((r) => setTimeout(r, 3000)),
      ])`);
    }

    async function screenshot(name, fullPage = false) {
      await waitForImages(fullPage);
      await sendSession("Page.bringToFront");
      const { data } = await sendSession(
        "Page.captureScreenshot",
        {
          format: "png",
          captureBeyondViewport: fullPage,
        },
        60000,
      );
      save(name, data);
      return data;
    }

    async function navigate(path, settleMs = 700) {
      console.log(`  -> ${path}`);
      await sendSession("Page.navigate", { url: `${siteUrl}${path}` });
      for (let i = 0; i < 40; i++) {
        await settle(200);
        const ready = await evaluate("document.readyState").catch(() => null);
        if (ready === "complete") break;
      }
      await settle(settleMs);
      await evaluate("Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))])");
    }

    async function collectRouteMetrics() {
      return evaluate(`(() => {
        const h1 = document.querySelector("h1");
        const h1Style = h1 ? getComputedStyle(h1) : null;
        const bodyStyle = getComputedStyle(document.body);
        const fontsLoaded = Array.from(document.fonts)
          .filter((f) => f.status === "loaded")
          .map((f) => f.family.replace(/["']/g, ""));
        const brokenImages = Array.from(document.images).filter(
          (img) => img.complete && img.naturalWidth === 0,
        ).length;
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const smallTargets = Array.from(
          document.querySelectorAll("a[href], button, input, textarea, select"),
        )
          .filter((node) => {
            if (node.closest("footer")) return false;
            const style = getComputedStyle(node);
            if (style.display === "none" || style.visibility === "hidden") return false;
            if (node.classList.contains("sr-only")) return false;
            const rect = node.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && (rect.height < 44 || rect.width < 44);
          })
          .map((node) => {
            const r = node.getBoundingClientRect();
            return node.tagName + " " + Math.round(r.width) + "x" + Math.round(r.height);
          });
        return {
          title: document.title,
          h1Text: h1?.textContent?.trim()?.slice(0, 60) ?? null,
          h1Font: h1Style?.fontFamily ?? null,
          bodyFont: bodyStyle.fontFamily,
          fontsLoaded: [...new Set(fontsLoaded)],
          brokenImages,
          overflow,
          smallTargets,
        };
      })()`);
    }

    async function dispatchKey(key, code, vk, text) {
      await sendSession("Input.dispatchKeyEvent", {
        type: text ? "keyDown" : "rawKeyDown",
        key,
        code,
        windowsVirtualKeyCode: vk,
        nativeVirtualKeyCode: vk,
        ...(text ? { text, unmodifiedText: text } : {}),
      });
      await sendSession("Input.dispatchKeyEvent", {
        type: "keyUp",
        key,
        code,
        windowsVirtualKeyCode: vk,
        nativeVirtualKeyCode: vk,
      });
      await settle(150);
    }

    async function compareImagesBase64(baseA, baseB) {
      return evaluate(`(async () => {
        const load = (src) =>
          new Promise((res, rej) => {
            const img = new Image();
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = src;
          });
        const [a, b] = await Promise.all([
          load("data:image/png;base64,${baseA}"),
          load("data:image/png;base64,${baseB}"),
        ]);
        if (a.width !== b.width || a.height !== b.height) {
          return {
            dimensionMatch: false,
            baselineDims: [a.width, a.height],
            currentDims: [b.width, b.height],
          };
        }
        const c1 = document.createElement("canvas");
        const c2 = document.createElement("canvas");
        const cd = document.createElement("canvas");
        c1.width = c2.width = cd.width = a.width;
        c1.height = c2.height = cd.height = a.height;
        const x1 = c1.getContext("2d");
        const x2 = c2.getContext("2d");
        const xd = cd.getContext("2d");
        x1.drawImage(a, 0, 0);
        x2.drawImage(b, 0, 0);
        const d1 = x1.getImageData(0, 0, a.width, a.height).data;
        const d2 = x2.getImageData(0, 0, a.width, a.height).data;
        const diffImg = xd.createImageData(a.width, a.height);
        const dd = diffImg.data;
        let sumAbs = 0;
        let over10 = 0;
        let over30 = 0;
        const totalPixels = a.width * a.height;
        for (let i = 0; i < d1.length; i += 4) {
          const dr = Math.abs(d1[i] - d2[i]);
          const dg = Math.abs(d1[i + 1] - d2[i + 1]);
          const db = Math.abs(d1[i + 2] - d2[i + 2]);
          sumAbs += (dr + dg + db) / 3;
          const m = Math.max(dr, dg, db);
          if (m > 10) {
            over10++;
            dd[i] = 255;
            dd[i + 1] = 0;
            dd[i + 2] = 128;
            dd[i + 3] = 255;
          } else {
            dd[i] = Math.round(d2[i] * 0.25);
            dd[i + 1] = Math.round(d2[i + 1] * 0.25);
            dd[i + 2] = Math.round(d2[i + 2] * 0.25);
            dd[i + 3] = 255;
          }
          if (m > 30) over30++;
        }
        xd.putImageData(diffImg, 0, 0);
        const diffPngBase64 = cd.toDataURL("image/png").split(",")[1];
        return {
          dimensionMatch: true,
          width: a.width,
          height: a.height,
          meanAbsoluteChannelDelta: sumAbs / totalPixels,
          pixelsDeltaOver10: over10,
          ratioDeltaOver10: over10 / totalPixels,
          pixelsDeltaOver30: over30,
          ratioDeltaOver30: over30 / totalPixels,
          diffPngBase64,
        };
      })()`);
    }

    await sendSession("Page.enable");
    await sendSession("Runtime.enable");
    await sendSession("Log.enable");
    await sendSession("Network.enable");
    await sendSession("Page.bringToFront");

    const widths = [
      { tag: "1440", width: 1440, height: 900, scale: 1 },
      { tag: "768", width: 768, height: 1024, scale: 1 },
      { tag: "375", width: 375, height: 812, scale: 1 },
    ];

    // 1. /testimonials + /work/[slug] (1:1 and 2:3 portrait) at 1440/768/375
    for (const vp of widths) {
      console.log(`Width ${vp.tag}: /testimonials & /work/[slug]...`);
      await setViewport(vp.width, vp.height, vp.scale);

      await navigate("/testimonials");
      qa.publicRoutes[`testimonials-${vp.tag}`] = await collectRouteMetrics();
      await screenshot(`testimonials-${vp.tag}-top.png`);
      await screenshot(`testimonials-${vp.tag}-fullpage.png`, true);

      await navigate("/work/firesense-company");
      qa.publicRoutes[`case-firesense-${vp.tag}`] = await collectRouteMetrics();
      await screenshot(`case-firesense-${vp.tag}-top.png`);
      await screenshot(`case-firesense-${vp.tag}-fullpage.png`, true);

      await navigate("/work/based-graphic-designs");
      qa.publicRoutes[`case-portrait-${vp.tag}`] = await collectRouteMetrics();
      await screenshot(`case-portrait-${vp.tag}-top.png`);
      await screenshot(`case-portrait-${vp.tag}-fullpage.png`, true);
    }

    // 2. Case study lightbox open / Esc focus-return on /work/firesense-company
    console.log("Case study lightbox interaction...");
    await setViewport(1440, 900, 1);
    await navigate("/work/firesense-company");
    const hasGalleryBtn = await evaluate(`(() => {
      const btn = document.querySelector("main button img")?.closest("button");
      if (!btn) return false;
      btn.scrollIntoView({ block: "center" });
      btn.focus();
      return true;
    })()`);
    if (hasGalleryBtn) {
      await dispatchKey("Enter", "Enter", 13, "\r");
    }
    await settle(400);
    const lightboxOpen = await evaluate(`Boolean(document.querySelector("[role=dialog]"))`);
    let lightboxFocus = null;
    if (lightboxOpen) {
      for (let i = 0; i < 20; i++) {
        const isClose = await evaluate(
          `Boolean(document.activeElement?.hasAttribute?.("data-lightbox-close"))`,
        );
        if (isClose) break;
        await settle(100);
      }
      lightboxFocus = await evaluate(`(() => {
        const el = document.activeElement;
        const st = el ? getComputedStyle(el) : null;
        return {
          tag: el?.tagName ?? null,
          text: el?.textContent?.trim() ?? null,
          isCloseBtn: Boolean(el?.hasAttribute?.("data-lightbox-close")),
          focusVisible: el?.matches?.(":focus-visible") ?? false,
          outlineStyle: st?.outlineStyle ?? null,
          outlineWidth: st?.outlineWidth ?? null,
          outlineColor: st?.outlineColor ?? null,
        };
      })()`);
      await screenshot("case-firesense-1440-lightbox.png");
      await dispatchKey("Escape", "Escape", 27);
      await settle(250);
    }
    const lightboxClosed = await evaluate(`({
      dialogGone: !document.querySelector("[role=dialog]"),
      focusReturnedToGalleryButton: document.activeElement?.tagName === "BUTTON" && Boolean(document.activeElement.querySelector("img")),
    })`);
    qa.caseStudyLightbox = { hasGalleryBtn, lightboxOpen, lightboxFocus, ...lightboxClosed };

    // 3. Keyboard focus capture on /testimonials
    await navigate("/testimonials");
    for (let i = 0; i < 6; i++) await dispatchKey("Tab", "Tab", 9);
    qa.publicRoutes["testimonials-1440-focus"] = await evaluate(`(() => {
      const el = document.activeElement;
      const st = el ? getComputedStyle(el) : null;
      return {
        tag: el?.tagName ?? null,
        text: el?.textContent?.trim()?.slice(0, 40) ?? null,
        focusVisible: el?.matches?.(":focus-visible") ?? false,
        outlineStyle: st?.outlineStyle ?? null,
        outlineWidth: st?.outlineWidth ?? null,
      };
    })()`);
    await screenshot("testimonials-1440-focus.png");

    // 4. Reduced-motion PNGs for /testimonials, /team, /contact
    console.log("Reduced-motion captures...");
    await sendSession("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    for (const [slug, label] of [
      ["/testimonials", "testimonials"],
      ["/team", "team"],
      ["/contact", "contact"],
    ]) {
      await navigate(slug, 1200);
      qa.reducedMotion[label] = await collectRouteMetrics();
      await screenshot(`${label}-1440-reduced-motion.png`);
    }
    await sendSession("Emulation.setEmulatedMedia", { features: [] });

    // 5. Font-isolation verification on / and /work
    console.log("Font isolation checks...");
    for (const [path, key] of [
      ["/", "home"],
      ["/work", "work"],
      ["/testimonials", "testimonials"],
    ]) {
      await navigate(path, 1500);
      qa.fontIsolation[key] = await evaluate(`(() => {
        const faces = Array.from(document.fonts).map((f) => ({
          family: f.family.replace(/["']/g, ""),
          status: f.status,
        }));
        const loadedArchivo = faces.some(
          (f) => f.family.toLowerCase().includes("archivo") && f.status === "loaded",
        );
        const fontResources = performance
          .getEntriesByType("resource")
          .filter((r) => r.initiatorType === "font" || /\\.woff2?(\\?|$)/.test(r.name))
          .map((r) => r.name);
        return {
          loadedArchivo,
          loadedFamilies: [...new Set(faces.filter((f) => f.status === "loaded").map((f) => f.family))],
          fontResourceCount: fontResources.length,
        };
      })()`);
    }

    // 6. Brutalist regression (/login, /styleguide, /not-found, authenticated /panel)
    console.log("Brutalist isolation & authenticated /panel regression...");
    await setViewport(1440, 900, 1);
    await navigate("/login", 1500);
    qa.brutalistRegression.login1440 = await collectRouteMetrics();
    const loginBase64 = await screenshot("login-1440.png");

    await navigate("/styleguide", 1500);
    qa.brutalistRegression.styleguide1440 = await collectRouteMetrics();
    await screenshot("styleguide-1440.png");

    await navigate("/nonexistent-phase7-route", 1200);
    qa.brutalistRegression.notFound1440 = await collectRouteMetrics();
    await screenshot("not-found-1440.png");

    const sessionToken = await mintEphemeralAdminSessionCookie();
    await sendSession("Network.setCookie", {
      name: "neo_session",
      value: sessionToken,
      url: siteUrl,
      httpOnly: true,
      sameSite: "Lax",
    });

    await navigate("/panel", 1500);
    qa.brutalistRegression.panel1440 = await collectRouteMetrics();
    const panelBase64 = await screenshot("panel-1440.png");

    await navigate("/panel/clients", 1500);
    qa.brutalistRegression.panelClients1440 = await collectRouteMetrics();
    await screenshot("panel-clients-1440.png");

    await navigate("/panel/portfolio", 1500);
    qa.brutalistRegression.panelPortfolio1440 = await collectRouteMetrics();
    await screenshot("panel-portfolio-1440.png");

    await setViewport(375, 812, 1);
    await navigate("/panel", 1200);
    qa.brutalistRegression.panel375 = await collectRouteMetrics();
    await screenshot("panel-375.png");

    // Compare login & panel against baselines if present
    await setViewport(1440, 900, 1);
    const loginBaselinePath = resolve("docs/screenshots/01-login-screen.png");
    if (existsSync(loginBaselinePath)) {
      const baselineB64 = readFileSync(loginBaselinePath).toString("base64");
      const { diffPngBase64, ...loginStats } = await compareImagesBase64(baselineB64, loginBase64);
      if (diffPngBase64) save("login-diff-1440.png", diffPngBase64);
      qa.loginDiff = loginStats;
    }
    const panelBaselinePath = resolve("docs/screenshots/03-panel-dashboard.png");
    if (existsSync(panelBaselinePath)) {
      const panelBaselineB64 = readFileSync(panelBaselinePath).toString("base64");
      const { diffPngBase64, ...panelStats } = await compareImagesBase64(panelBaselineB64, panelBase64);
      if (diffPngBase64) save("panel-diff-1440.png", diffPngBase64);
      qa.panelDiff = panelStats;
    }

    const browserInternal = [
      "Could not establish connection. Receiving end does not exist.",
    ];
    qa.consoleErrorsRaw = qa.consoleErrors;
    qa.pageErrors = qa.consoleErrors.filter(
      (entry) => !browserInternal.some((p) => entry.includes(p)),
    );

    writeFileSync(resolve(outDir, "qa-results.json"), JSON.stringify(qa, null, 2));
    console.log("\nPhase 7 QA summary written.");

    if (qa.pageErrors.length > 0) {
      throw new Error(`Console/runtime errors: ${qa.pageErrors.join(" | ")}`);
    }

    for (const [k, v] of Object.entries(qa.publicRoutes)) {
      if (v && typeof v === "object" && "overflow" in v) {
        if (v.overflow > 0) throw new Error(`Overflow on ${k}: ${v.overflow}`);
        if (v.brokenImages > 0) throw new Error(`Broken images on ${k}: ${v.brokenImages}`);
        if (v.smallTargets?.length > 0) {
          throw new Error(`Targets <44px on ${k}: ${JSON.stringify(v.smallTargets)}`);
        }
      }
    }

    for (const [k, v] of Object.entries(qa.fontIsolation)) {
      if (v.loadedArchivo) {
        throw new Error(`Archivo Black was loaded on public route ${k}`);
      }
    }

    for (const [k, v] of Object.entries(qa.brutalistRegression)) {
      if (!v.h1Font?.toLowerCase().includes("archivo")) {
        throw new Error(`Brutalist route ${k} missing Archivo Black on H1: ${v.h1Font}`);
      }
    }

    ws.close();
  } finally {
    edgeProcess.kill();
    console.log("Headless Edge terminated.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Phase 7 capture failed:", err);
    process.exit(1);
  });
