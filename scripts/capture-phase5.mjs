#!/usr/bin/env node
/**
 * Design Overhaul Phase 5 — Home QA captures.
 *
 * Runs against a production build (no dev indicator). For each width it
 * captures the hero arc stops, every home section, the mobile strip, a
 * reduced-motion pass, overlay open/close/focus-return parity, keyboard
 * focus, horizontal-overflow, console-error, and visible-media completion
 * checks. Writes screenshots + qa-results.json to
 * docs/screenshots/design-overhaul-phase5/.
 *
 * Usage: node scripts/capture-phase5.mjs [siteUrl]   (default http://localhost:3001)
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";

const siteUrl = process.argv[2] ?? "http://localhost:3001";
const outDir = resolve("docs/screenshots/design-overhaul-phase5");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const port = 9226;

mkdirSync(outDir, { recursive: true });

const qa = {
  widths: {},
  reducedMotion: null,
  overlay: null,
  keyboard: null,
  consoleErrors: [],
  mediaChecks: {},
};

function save(name, data) {
  const p = resolve(outDir, name);
  writeFileSync(p, Buffer.from(data, "base64"));
  console.log(`  saved ${name}`);
}

async function main() {
  console.log("Launching headless Edge for Phase 5 captures...");
  const edgeProcess = spawn(edgePath, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    `--user-data-dir=${process.env.TEMP}\\edge_profile_phase5_${Date.now()}`,
    "about:blank",
  ]);

  await new Promise((r) => setTimeout(r, 2500));

  try {
    const vRes = await fetch(`http://127.0.0.1:${port}/json/version`);
    const vData = await vRes.json();
    const ws = new (globalThis.WebSocket)(vData.webSocketDebuggerUrl);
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
        qa.consoleErrors.push(msg.params.args?.map((a) => a.value ?? a.description).join(" "));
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
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });

    function sendSession(method, params = {}) {
      const id = msgId++;
      return new Promise((res, rej) => {
        pending.set(id, { resolve: res, reject: rej });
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

    async function settle(ms = 1200) {
      await new Promise((r) => setTimeout(r, ms));
    }

    async function navigateHome() {
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        await sendSession("Page.navigate", { url: `${siteUrl}/` });
        await settle(2600);
        const ready = await evaluate(
          "document.querySelector('h1')?.textContent?.includes('digital flagships') === true",
        );
        if (ready) return;
        console.warn(`  home did not render; retrying navigation (${attempt}/3)`);
        await settle(2000);
      }
      throw new Error("Home route did not render its editorial H1 after 3 attempts");
    }

    async function waitForVisibleImages() {
      await evaluate(`new Promise((resolve) => {
        const visible = Array.from(document.images).filter((image) => {
          const rect = image.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
        });
        const pending = visible.filter((image) => !image.complete);
        if (pending.length === 0) return resolve();
        pending.forEach((image) => {
          image.loading = "eager";
          const source = image.currentSrc || image.src;
          if (source) image.src = source;
        });
        let remaining = pending.length;
        const finish = () => {
          remaining -= 1;
          if (remaining <= 0) resolve();
        };
        pending.forEach((image) => {
          image.addEventListener("load", finish, { once: true });
          image.addEventListener("error", finish, { once: true });
        });
        setTimeout(resolve, 8000);
      })`);
      const pending = await evaluate(`Array.from(document.images).filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && !image.complete;
      }).length`);
      if (pending > 0) throw new Error(`Visible image did not finish loading (${pending} pending)`);
      await settle(100);
      const broken = await evaluate(`Array.from(document.images).filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && image.complete && image.naturalWidth === 0;
      }).length`);
      if (broken > 0) throw new Error(`Visible image failed to load (${broken} broken)`);
    }

    async function loadAllImages() {
      const height = await evaluate("document.documentElement.scrollHeight");
      const step = await evaluate("Math.max(500, Math.floor(innerHeight * 0.8))");
      for (let y = 0; y < height; y += step) {
        await evaluate(`window.scrollTo(0, ${y})`);
        await settle(300);
        await waitForVisibleImages();
      }
      await evaluate("window.scrollTo(0, document.documentElement.scrollHeight)");
      await settle(500);
      await waitForVisibleImages();
      await evaluate("window.scrollTo(0, 0)");
      await settle(500);
    }

    async function screenshot(name) {
      await waitForVisibleImages();
      qa.mediaChecks[name] = await evaluate(`Array.from(document.images).filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
      }).map((image) => ({ complete: image.complete, naturalWidth: image.naturalWidth }))`);
      const { data } = await sendSession("Page.captureScreenshot", { format: "png" });
      save(name, data);
    }

    await sendSession("Page.enable");
    await sendSession("Runtime.enable");
    await sendSession("Log.enable");
    await sendSession("Page.bringToFront");
    await sendSession("Page.addScriptToEvaluateOnNewDocument", {
      source: `
        window.__pw = { cls: 0 };
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.__pw.cls += e.value;
          }).observe({ type: "layout-shift", buffered: true });
        } catch (err) { /* observers unsupported */ }
      `,
    });

    const sections = [
      ["Manifesto and featured work", "deck"],
      ["Capabilities and studio figures", "capabilities"],
      ["Selected work", "cobalt"],
      ["Client words", "quotes"],
      ["The collective", "team"],
    ];

    const widths = [
      { w: 1440, h: 900, scale: 1, tag: "1440" },
      { w: 768, h: 1024, scale: 1, tag: "768" },
      { w: 375, h: 812, scale: 2, tag: "375" },
    ];

    for (const { w, h, scale, tag } of widths) {
      console.log(`Width ${tag}: navigating...`);
      await sendSession("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: h,
        deviceScaleFactor: scale,
        mobile: w < 768,
      });
      await navigateHome();

      const result = { overflow: null, scrollMetrics: null, loadMetrics: null };

      // Clean load-only metrics pass: no scrolling, no interaction, so the
      // LCP candidate stays the above-the-fold hero.
      await settle(6000);
      result.loadMetrics = await evaluate("window.__pw");

      // Hero arc stops (desktop) or static stack (mobile).
      await evaluate("window.scrollTo(0, 0)");
      await settle(500);
      await screenshot(`home-${tag}-hero-cluster.png`);

      if (w >= 768) {
        const stops = [
          ["mid", 0.5],
          ["row", 1.0],
        ];
        for (const [label, p] of stops) {
          await evaluate(`(() => {
            const t = document.querySelector(".ed-hero-track");
            if (!t) return;
            const range = Math.max(1, t.offsetHeight - window.innerHeight);
            window.scrollTo(0, t.offsetTop + ${p} * range);
          })()`);
          await settle(600);
          await screenshot(`home-${tag}-hero-${label}.png`);
        }
      } else {
        await evaluate("window.scrollTo(0, document.querySelector('.ed-hero-band')?.offsetTop ?? 0)");
        await settle(500);
        await screenshot(`home-${tag}-hero-strip.png`);
      }

      // Section captures.
      for (const [label, name] of sections) {
        await evaluate(`document.querySelector('section[aria-label="${label}"]')?.scrollIntoView()`);
        await settle(700);
        await screenshot(`home-${tag}-${name}.png`);
      }

      // Full page + overflow + metrics.
      result.overflow = await evaluate(
        "document.documentElement.scrollWidth - window.innerWidth",
      );
      await settle(2500); // let LCP finalise
      result.scrollMetrics = await evaluate("window.__pw");
      qa.widths[tag] = result;

      await loadAllImages();
      // Chrome's beyond-viewport capture leaves a sticky hero blank when it
      // captures outside the active viewport. Unpin it only for this artifact
      // so the full-page image shows the real composed page once, not a
      // stitched sticky-state hole.
      await evaluate(`(() => {
        const style = document.createElement("style");
        style.id = "phase5-fullpage-capture";
        style.textContent = "@media (min-width: 768px) { .ed-hero-track { height: 100svh !important; } .ed-hero-stage { position: relative !important; top: auto !important; height: 100svh !important; } }";
        document.head.append(style);
        window.scrollTo(0, 0);
      })()`);
      await settle(500);
      await waitForVisibleImages();
      const { data } = await sendSession("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: true,
      });
      save(`home-${tag}-fullpage.png`, data);
      await evaluate("document.querySelector('#phase5-fullpage-capture')?.remove()");
    }

    // Reduced motion (desktop): un-pinned composed row.
    console.log("Reduced-motion pass...");
    await sendSession("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await sendSession("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await navigateHome();
    qa.reducedMotion = {
      trackHeight: await evaluate("document.querySelector('.ed-hero-track')?.offsetHeight ?? null"),
      stagePosition: await evaluate(
        "document.querySelector('.ed-hero-stage') ? getComputedStyle(document.querySelector('.ed-hero-stage')).position : null",
      ),
    };
    await screenshot("home-1440-reduced-motion.png");
    await sendSession("Emulation.setEmulatedMedia", { features: [] });

    // Overlay parity from home (cobalt section).
    console.log("Overlay parity...");
    await navigateHome();
    await evaluate(`document.querySelector('section[aria-label="Selected work"] a')?.scrollIntoView({ block: "center" })`);
    await settle(600);
    const overlayOpen = await evaluate(`(() => {
      // Project cards are direct <a> children of the cobalt grid — NOT the
      // "View full archive" header link.
      const a = document.querySelector('section[aria-label="Selected work"] div.grid > a');
      if (!a) return "no-card";
      a.focus();
      a.click();
      return a.getAttribute("href");
    })()`);
    // Long settle: the cover image needs a fresh size-variant fetch, and the
    // AnimatePresence exit (0.18s) can lag under headless rAF throttling.
    await settle(3000);
    const overlayState = await evaluate(`(() => {
      const el = document.querySelector("[data-editorial-overlay]");
      const panel = el?.querySelector("[data-overlay-panel]");
      const image = el?.querySelector("img");
      return {
        cardClicked: ${JSON.stringify(overlayOpen)},
        overlayPresent: Boolean(el),
        overlayText: el ? el.textContent.slice(0, 80) : null,
        overlayOpacity: el ? getComputedStyle(el).opacity : null,
        panelBackground: panel ? getComputedStyle(panel).backgroundColor : null,
        imageComplete: image?.complete ?? null,
        imageNaturalWidth: image?.naturalWidth ?? null,
        imageSrc: image?.currentSrc ?? null,
      };
    })()`);
    await evaluate(`new Promise((resolve) => {
      const image = document.querySelector("[data-editorial-overlay] img");
      const finish = () => setTimeout(resolve, 300);
      if (image?.complete) finish();
      else image?.addEventListener("load", finish, { once: true });
      setTimeout(resolve, 5000);
    })`);
    await sendSession("Page.bringToFront");
    await evaluate("new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))");
    await screenshot("home-1440-overlay-open.png");

    // Escape closes and returns focus to the trigger.
    await sendSession("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
      nativeVirtualKeyCode: 27,
    });
    await sendSession("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
      nativeVirtualKeyCode: 27,
    });
    // Wait past the exit animation so the DOM query sees the unmounted tree.
    await settle(3000);
    const overlayClosed = await evaluate(`(() => ({
      overlayGone: !document.querySelector("[data-editorial-overlay]"),
      focusReturned: document.activeElement?.tagName === "A" && document.activeElement.getAttribute("href")?.startsWith("/work/"),
      focusHref: document.activeElement?.getAttribute?.("href") ?? null,
    }))()`);
    qa.overlay = { ...overlayState, ...overlayClosed };
    await screenshot("home-1440-overlay-closed.png");

    // Keyboard focus: tab from the top into the hero plates.
    console.log("Keyboard focus...");
    await navigateHome();
    for (let i = 0; i < 9; i++) {
      await sendSession("Input.dispatchKeyEvent", {
        type: "rawKeyDown",
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
        nativeVirtualKeyCode: 9,
      });
      await sendSession("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
        nativeVirtualKeyCode: 9,
      });
      await settle(120);
    }
    qa.keyboard = await evaluate(`(() => {
      const el = document.activeElement;
      const style = el ? getComputedStyle(el) : null;
      return {
        tag: el?.tagName ?? null,
        href: el?.getAttribute?.("href") ?? null,
        outlineWidth: style?.outlineWidth ?? null,
        outlineStyle: style?.outlineStyle ?? null,
        inHeroBand: Boolean(el?.closest?.(".ed-hero-band")),
      };
    })()`);
    await screenshot("home-1440-keyboard-focus.png");

    writeFileSync(resolve(outDir, "qa-results.json"), JSON.stringify(qa, null, 2));
    console.log("\nQA results:", JSON.stringify(qa, null, 2));
    ws.close();
  } finally {
    edgeProcess.kill();
    console.log("Headless Edge terminated.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Capture failed:", err);
    process.exit(1);
  });