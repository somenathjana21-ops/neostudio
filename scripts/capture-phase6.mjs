#!/usr/bin/env node
/**
 * Design Overhaul Phase 6 — Team + Contact QA.
 *
 * Usage: node scripts/capture-phase6.mjs [siteUrl]
 * Captures 375/768/1440 route evidence and exercises the real inquiry action.
 * The temporary QA inquiry is deleted before the script exits.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const siteUrl = process.argv[2] ?? "http://localhost:3001";
const outDir = resolve("docs/screenshots/design-overhaul-phase6");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const port = 9236;
const qaEmail = `phase6-qa-${Date.now()}@example.invalid`;

mkdirSync(outDir, { recursive: true });

const env = Object.fromEntries(
  readFileSync(resolve(process.cwd(), ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((line) => line.includes("="))
    .map((line) => {
      const index = line.indexOf("=");
      let value = line.slice(index + 1).trim();
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      return [line.slice(0, index).trim(), value];
    }),
);

if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing Supabase credentials for Phase 6 inquiry cleanup");
}

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const qa = {
  date: "2026-12-18",
  widths: {},
  keyboard: {},
  form: {},
  consoleErrors: [],
};

function save(name, data) {
  writeFileSync(resolve(outDir, name), Buffer.from(data, "base64"));
  console.log(`  saved ${name}`);
}

async function main() {
  console.log("Launching headless Edge for Phase 6 captures...");
  const edgeProcess = spawn(edgePath, [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    `--user-data-dir=${process.env.TEMP}\\edge_profile_phase6_${Date.now()}`,
    "about:blank",
  ]);

  await new Promise((resolve) => setTimeout(resolve, 2500));

  try {
    const versionResponse = await fetch(`http://127.0.0.1:${port}/json/version`);
    const version = await versionResponse.json();
    const ws = new globalThis.WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve) => {
      ws.onopen = resolve;
    });

    let messageId = 1;
    const pending = new Map();
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) {
        const { resolve, reject } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) reject(message.error);
        else resolve(message.result);
      } else if (
        message.method === "Runtime.consoleAPICalled" &&
        message.params.type === "error"
      ) {
        qa.consoleErrors.push(
          message.params.args?.map((arg) => arg.value ?? arg.description).join(" "),
        );
      } else if (message.method === "Runtime.exceptionThrown") {
        const details = message.params.exceptionDetails;
        qa.consoleErrors.push(
          details?.exception?.description ?? details?.text ?? "exception",
        );
      }
    };

    function send(method, params = {}) {
      const id = messageId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", {
      targetId,
      flatten: true,
    });

    function sendSession(method, params = {}) {
      const id = messageId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, sessionId, method, params }));
      });
    }

    async function evaluate(expression) {
      const result = await sendSession("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      return result.result?.value;
    }

    async function settle(ms = 1000) {
      await new Promise((resolve) => setTimeout(resolve, ms));
    }

    async function waitForRoute(expectedText, waitMs = 1800) {
      await settle(waitMs);
      const ready = await evaluate(
        `document.querySelector("h1")?.textContent?.includes(${JSON.stringify(expectedText)}) === true`,
      );
      if (!ready) throw new Error(`Route did not render expected heading: ${expectedText}`);
    }

    async function navigate(path, expectedText, waitMs = 1800) {
      await sendSession("Page.navigate", { url: `${siteUrl}${path}` });
      await waitForRoute(expectedText, waitMs);
      await evaluate("document.fonts.ready");
    }

    async function waitForVisibleImages(fullPage = false) {
      const includeAll = Boolean(fullPage);
      await evaluate(`new Promise((resolve) => {
        let resolved = false;
        const done = () => {
          if (resolved) return;
          resolved = true;
          resolve();
        };
        setTimeout(done, 8000);

        const allImages = Array.from(document.images);
        const targets = ${includeAll}
          ? allImages
          : allImages.filter((image) => {
              const rect = image.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
            });
        const decodeAll = () => {
          Promise.all(
            targets
              .filter(
                (image) =>
                  image.complete &&
                  image.naturalWidth > 0 &&
                  typeof image.decode === "function",
              )
              .map((image) => image.decode().catch(() => {})),
          ).then(done, done);
        };
        const pending = targets.filter((image) => !image.complete);
        if (pending.length === 0) return decodeAll();
        let remaining = pending.length;
        const finishOne = () => {
          remaining -= 1;
          if (remaining <= 0) decodeAll();
        };
        pending.forEach((image) => {
          image.addEventListener("load", finishOne, { once: true });
          image.addEventListener("error", finishOne, { once: true });
          image.loading = "eager";
          const source = image.currentSrc || image.src;
          if (source) image.src = source;
        });
      })`);
      const pending = await evaluate(`(() => {
        const allImages = Array.from(document.images);
        const targets = ${includeAll}
          ? allImages
          : allImages.filter((image) => {
              const rect = image.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
            });
        return targets.filter((image) => !image.complete).length;
      })()`);
      if (pending > 0) {
        throw new Error(`${pending} ${includeAll ? "image(s)" : "visible image(s)"} did not load`);
      }
    }

    async function screenshot(name, fullPage = false) {
      await waitForVisibleImages(fullPage);
      const { data } = await sendSession("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: fullPage,
      });
      save(name, data);
    }

    async function setViewport(width, height, scale) {
      await sendSession("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: scale,
        mobile: width < 768,
      });
    }

    // Visible interactive elements smaller than 44x44 (footer chrome excluded:
    // global shell audited in earlier phases, not part of these routes).
    const SMALL_TARGETS = `(() => {
      const nodes = Array.from(document.querySelectorAll("a[href], button, input, textarea, select")).filter((node) => {
        if (node.closest("footer")) return false;
        const style = getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden") return false;
        if (node.classList.contains("sr-only")) return false;
        const rect = node.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
      return nodes.filter((node) => {
        const rect = node.getBoundingClientRect();
        return rect.height < 44 || rect.width < 44;
      }).map((node) => {
        const rect = node.getBoundingClientRect();
        return node.tagName + (node.name ? "[" + node.name + "]" : "") + " " + Math.round(rect.width) + "x" + Math.round(rect.height);
      });
    })()`;

    async function dispatchKey(key, code, virtualKeyCode) {
      for (const type of ["rawKeyDown", "keyUp"]) {
        await sendSession("Input.dispatchKeyEvent", {
          type,
          key,
          code,
          windowsVirtualKeyCode: virtualKeyCode,
          nativeVirtualKeyCode: virtualKeyCode,
        });
      }
      await settle(150);
    }

    async function tabStop() {
      await dispatchKey("Tab", "Tab", 9);
      return evaluate(`(() => {
        const node = document.activeElement;
        if (!node || node === document.body) return null;
        const style = getComputedStyle(node);
        return {
          tag: node.tagName,
          name: node.getAttribute("name") || "",
          value: "value" in node ? String(node.value).slice(0, 40) : "",
          text: (node.textContent || node.getAttribute("aria-label") || node.name || "").trim().slice(0, 30),
          focusVisible: node.matches(":focus-visible"),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineOffset: style.outlineOffset,
        };
      })()`);
    }

    async function focusTrace(label, stops = 12, minStops = 10) {
      const trace = [];
      for (let index = 0; index < stops; index += 1) {
        const stop = await tabStop();
        if (!stop) break;
        trace.push(stop);
      }
      qa.keyboard[label] = trace;
      if (trace.length < minStops) {
        throw new Error(`${label}: focus trace stopped after ${trace.length} stops (expected at least ${minStops})`);
      }
      const hidden = trace.filter((stop) => stop.outlineStyle === "none" || stop.outlineWidth === "0px");
      if (hidden.length > 0) {
        throw new Error(`${label}: ${hidden.length} focus stop(s) without a visible outline`);
      }
      const notVisible = trace.filter((stop) => !stop.focusVisible);
      if (notVisible.length > 0) {
        throw new Error(`${label}: ${notVisible.length} focus stop(s) not :focus-visible`);
      }
      return trace;
    }

    await sendSession("Page.enable");
    await sendSession("Runtime.enable");
    await sendSession("Log.enable");
    await sendSession("Page.bringToFront");

    const widths = [
      { tag: "1440", width: 1440, height: 900, scale: 1 },
      { tag: "768", width: 768, height: 1024, scale: 1 },
      { tag: "375", width: 375, height: 812, scale: 2 },
    ];

    for (const viewport of widths) {
      console.log(`Width ${viewport.tag}: team and contact...`);
      await setViewport(viewport.width, viewport.height, viewport.scale);

      await navigate("/team", "Small roster");
      await screenshot(`team-${viewport.tag}-top.png`);
      const teamOverflow = await evaluate(
        "document.documentElement.scrollWidth - window.innerWidth",
      );
      const teamState = await evaluate(`({
        memberHeadings: Array.from(document.querySelectorAll("h2")).filter((heading) => heading.closest("[data-team-roster]")).length,
        brokenImages: Array.from(document.images).filter((image) => image.complete && image.naturalWidth === 0).length,
        unsafeLinks: Array.from(document.querySelectorAll("[data-team-roster] a")).filter((link) => !/^(https?:|mailto:)/i.test(link.getAttribute("href") || "")).length,
        duplicateIds: (() => {
          const ids = Array.from(document.querySelectorAll("[id]")).map((node) => node.id);
          return ids.filter((id, index) => ids.indexOf(id) !== index);
        })().length,
      })`);
      await screenshot(`team-${viewport.tag}-fullpage.png`, true);

      await navigate("/contact", "Bring us the hard brief");
      await screenshot(`contact-${viewport.tag}-initial.png`);
      const contactOverflow = await evaluate(
        "document.documentElement.scrollWidth - window.innerWidth",
      );
      const contactState = await evaluate(`({
        fields: Array.from(document.querySelectorAll("[data-contact-form] input, [data-contact-form] textarea")).map((field) => field.name),
        hasTypeField: Boolean(document.querySelector("[data-contact-form] [name=type]")),
        hasFooterForm: Boolean(document.querySelector("footer form")),
        honeypotHidden: (() => {
          const field = document.querySelector("[data-contact-form] [name=honeypot]");
          return Boolean(field && field.closest("[aria-hidden=true]") && field.tabIndex === -1);
        })(),
        duplicateIds: (() => {
          const ids = Array.from(document.querySelectorAll("[id]")).map((node) => node.id);
          return ids.filter((id, index) => ids.indexOf(id) !== index);
        })().length,
      })`);
      await screenshot(`contact-${viewport.tag}-fullpage.png`, true);

      qa.widths[viewport.tag] = {
        teamOverflow,
        contactOverflow,
        team: teamState,
        contact: contactState,
      };
    }

    console.log("44px target check...");
    await setViewport(1440, 900, 1);
    await navigate("/team", "Small roster");
    const teamSmallTargets = await evaluate(SMALL_TARGETS);
    await navigate("/contact", "Bring us the hard brief");
    const contactSmallTargets = await evaluate(SMALL_TARGETS);
    qa.smallTargets = { team: teamSmallTargets, contact: contactSmallTargets };
    if (teamSmallTargets.length > 0 || contactSmallTargets.length > 0) {
      throw new Error(
        `Interactive targets under 44px: team=${JSON.stringify(teamSmallTargets)} contact=${JSON.stringify(contactSmallTargets)}`,
      );
    }

    console.log("Keyboard focus trace...");
    await navigate("/team", "Small roster");
    await focusTrace("team", 12, 10);
    await screenshot("team-1440-focus.png");

    await navigate("/contact", "Bring us the hard brief");
    const contactTrace = await focusTrace("contact", 18, 16);
    const reachedFormControls = contactTrace.some(
      (stop) =>
        stop.name === "budget" ||
        stop.name === "message" ||
        stop.tag === "TEXTAREA" ||
        stop.tag === "BUTTON",
    );
    if (!reachedFormControls) {
      throw new Error("contact: 18-stop focus trace did not reach budget pills, textarea, or submit");
    }

    await navigate("/contact", "Bring us the hard brief");
    let budgetFocused = null;
    for (let index = 0; index < 25; index += 1) {
      const stop = await tabStop();
      if (stop && stop.name === "budget") {
        budgetFocused = stop;
        break;
      }
    }
    if (!budgetFocused) {
      throw new Error("contact: could not tab to budget radio pills");
    }
    await dispatchKey("ArrowDown", "ArrowDown", 40);
    const contactBudgetPill = await evaluate(`(() => {
      const node = document.activeElement;
      if (!node || node.name !== "budget") return null;
      node.closest("fieldset")?.scrollIntoView({ block: "center" });
      const checkMark = node.parentElement?.querySelector(".check-mark");
      const checkDisplay = checkMark ? getComputedStyle(checkMark).display : "missing";
      const pill = node.nextElementSibling;
      const pillOutline = pill ? getComputedStyle(pill).outlineStyle : "missing";
      return {
        value: node.value,
        checked: node.checked,
        focusVisible: node.matches(":focus-visible"),
        checkDisplay,
        pillOutline,
      };
    })()`);
    await settle(150);
    qa.keyboard.contactBudgetPill = contactBudgetPill;
    await screenshot("contact-1440-focus.png");

    console.log("Reduced-motion check...");
    await sendSession("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await navigate("/team", "Small roster");
    const reducedMotionTeam = await evaluate(`({
      matches: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      teamOverflow: document.documentElement.scrollWidth - window.innerWidth,
    })`);
    await navigate("/contact", "Bring us the hard brief");
    const reducedMotionContact = await evaluate(`({
      matches: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      contactOverflow: document.documentElement.scrollWidth - window.innerWidth,
    })`);
    await sendSession("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
    qa.reducedMotion = {
      matches: reducedMotionTeam.matches && reducedMotionContact.matches,
      teamOverflow: reducedMotionTeam.teamOverflow,
      contactOverflow: reducedMotionContact.contactOverflow,
    };

    console.log("Contact anti-bot and success checks...");
    await setViewport(1440, 900, 1);

    await navigate("/contact", "Bring us the hard brief", 650);
    await evaluate(`(() => {
      const form = document.querySelector("[data-contact-form]");
      if (!form) return false;
      form.elements.name.value = "Phase Six Timing";
      form.elements.email.value = ${JSON.stringify(qaEmail)};
      form.elements.company.value = "QA Lab";
      form.elements.message.value = "This submission must be rejected by the timing guard.";
      form.requestSubmit();
      return true;
    })()`);
    await settle(1800);
    const timingError = await evaluate(
      `document.querySelector("[data-contact-error]")?.textContent?.trim() ?? null`,
    );
    await screenshot("contact-1440-error.png");
    const { count: rowsAfterTimingError } = await supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("email", qaEmail);

    await navigate("/contact", "Bring us the hard brief", 3200);
    await evaluate(`(() => {
      const form = document.querySelector("[data-contact-form]");
      if (!form) return false;
      form.elements.name.value = "Phase Six Success";
      form.elements.email.value = ${JSON.stringify(qaEmail)};
      form.elements.company.value = "QA Lab";
      form.elements.budget.value = "$15K - $35K (FULL ARCHITECTURE)";
      form.elements.message.value = "This is the verified Phase Six inquiry submission for the editorial contact form.";
      form.requestSubmit();
      return true;
    })()`);
    await settle(3000);
    const successVisible = await evaluate(
      `Boolean(document.querySelector("[data-contact-success]"))`,
    );
    await screenshot("contact-1440-success.png");
    const { data: persistedRows, count: rowsAfterSuccess } = await supabase
      .from("inquiries")
      .select("name, email, company, budget, message", { count: "exact" })
      .eq("email", qaEmail);
    const persisted = persistedRows?.[0] ?? null;
    const resetVisible = await evaluate(`(() => {
      const button = Array.from(document.querySelectorAll("button")).find((node) => node.textContent?.includes("Send another brief"));
      if (!button) return false;
      button.click();
      return true;
    })()`);
    await settle(200);
    const resetFormVisible = await evaluate(
      `Boolean(document.querySelector("[data-contact-form]"))`,
    );

    qa.form = {
      timingError,
      rowsAfterTimingError,
      successVisible,
      rowsAfterSuccess,
      persisted,
      resetVisible,
      resetFormVisible,
    };

    // "Could not establish connection. Receiving end does not exist." is a
    // browser-internal runtime-messaging artifact (an extension or Edge
    // component whose context was destroyed). The app never uses
    // chrome.runtime, so it cannot originate from page code. Raw entries are
    // preserved in qa.consoleErrorsRaw; only page-attributable errors fail.
    const browserInternal = [
      "Could not establish connection. Receiving end does not exist.",
    ];
    qa.consoleErrorsRaw = qa.consoleErrors;
    qa.pageErrors = qa.consoleErrors.filter(
      (entry) => !browserInternal.some((pattern) => entry.includes(pattern)),
    );

    writeFileSync(resolve(outDir, "qa-results.json"), JSON.stringify(qa, null, 2));
    console.log("\nQA results:", JSON.stringify(qa, null, 2));

    if (qa.widths["1440"]?.contact?.hasFooterForm) {
      throw new Error("Footer quick-inquiry form must not render on /contact");
    }
    if (
      !qa.keyboard.contactBudgetPill ||
      qa.keyboard.contactBudgetPill.value !== "$15K - $35K (FULL ARCHITECTURE)" ||
      !qa.keyboard.contactBudgetPill.checked ||
      !qa.keyboard.contactBudgetPill.focusVisible ||
      qa.keyboard.contactBudgetPill.checkDisplay === "none"
    ) {
      throw new Error(
        `Budget pill keyboard check failed: ${JSON.stringify(qa.keyboard.contactBudgetPill)}`,
      );
    }
    if (
      !qa.reducedMotion?.matches ||
      qa.reducedMotion.teamOverflow > 0 ||
      qa.reducedMotion.contactOverflow > 0
    ) {
      throw new Error(
        `Reduced-motion check failed: ${JSON.stringify(qa.reducedMotion)}`,
      );
    }
    if (!timingError) throw new Error("Timing guard did not expose an inline error");
    if (rowsAfterTimingError !== 0) throw new Error("Timing-rejected inquiry created a row");
    if (!successVisible || rowsAfterSuccess !== 1) {
      throw new Error("Valid inquiry did not reach the success state");
    }
    if (!persisted || persisted.name !== "Phase Six Success") {
      throw new Error("Valid inquiry was not persisted correctly");
    }
    if (!resetVisible || !resetFormVisible) {
      throw new Error("Send another brief did not restore the form");
    }
    if (qa.pageErrors.length > 0) {
      throw new Error(`Console/runtime errors were recorded: ${qa.pageErrors.join(" | ")}`);
    }

    ws.close();
  } finally {
    await supabase.from("inquiries").delete().eq("email", qaEmail);
    edgeProcess.kill();
    console.log("Temporary inquiry removed. Headless Edge terminated.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Phase 6 capture failed:", error);
    process.exit(1);
  });
