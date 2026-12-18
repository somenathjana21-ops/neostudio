#!/usr/bin/env node
/**
 * Design Overhaul Phase 7 — Lighthouse Matrix across all public routes.
 *
 * Runs desktop + mobile Lighthouse 13.9.0 via Headless Edge against a running
 * production server (default http://localhost:3001).
 *
 * Usage: node scripts/lighthouse-phase7.mjs [siteUrl]
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const siteUrl = process.argv[2] ?? "http://localhost:3001";
const outDir = resolve("docs/screenshots/design-overhaul-phase7");
const perfDir = resolve(outDir, "performance");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

mkdirSync(perfDir, { recursive: true });

const ROUTES = [
  { key: "home", path: "/" },
  { key: "work", path: "/work" },
  { key: "case-study", path: "/work/firesense-company" },
  { key: "team", path: "/team" },
  { key: "contact", path: "/contact" },
  { key: "testimonials", path: "/testimonials" },
];

const summary = {
  date: "2026-12-18",
  server: "Next.js production build",
  browser: "Headless Edge via Lighthouse 13.9.0",
  gates: {
    desktopPerformanceMin: 95,
    mobilePerformanceMin: 85,
    accessibilityMin: 98,
  },
  routes: {},
};

function runLighthouse(routeKey, path, mode) {
  const outPath = resolve(perfDir, `${routeKey}-${mode}.json`);
  const chromeFlags = "--headless=new --disable-gpu --no-sandbox --disable-dev-shm-usage";
  const args = [
    "--yes",
    "lighthouse",
    `${siteUrl}${path}`,
    "--output=json",
    `--output-path=${outPath}`,
    "--only-categories=performance,accessibility,best-practices,seo",
    `--chrome-flags="${chromeFlags}"`,
    "--quiet",
  ];
  if (mode === "desktop") {
    args.push("--preset=desktop");
  }

  console.log(`Running Lighthouse (${mode}) on ${path}...`);
  const result = spawnSync("npx.cmd", args, {
    env: { ...process.env, CHROME_PATH: edgePath },
    stdio: "inherit",
    shell: true,
  });

  if (result.status !== 0) {
    throw new Error(`Lighthouse failed for ${path} (${mode}) with exit ${result.status}`);
  }

  const report = JSON.parse(readFileSync(outPath, "utf8"));
  const cats = report.categories;
  const audits = report.audits;
  return {
    report: `docs/screenshots/design-overhaul-phase7/performance/${routeKey}-${mode}.json`,
    performance: Math.round((cats.performance?.score ?? 0) * 100),
    accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
    bestPractices: Math.round((cats["best-practices"]?.score ?? 0) * 100),
    seo: Math.round((cats.seo?.score ?? 0) * 100),
    lcpMs: Math.round(audits["largest-contentful-paint"]?.numericValue ?? 0),
    cls: Number((audits["cumulative-layout-shift"]?.numericValue ?? 0).toFixed(4)),
  };
}

const failures = [];

for (const route of ROUTES) {
  const desktop = runLighthouse(route.key, route.path, "desktop");
  const mobile = runLighthouse(route.key, route.path, "mobile");
  summary.routes[route.key] = { path: route.path, desktop, mobile };

  if (desktop.performance < summary.gates.desktopPerformanceMin) {
    failures.push(`${route.path} desktop perf ${desktop.performance} < 95`);
  }
  if (mobile.performance < summary.gates.mobilePerformanceMin) {
    failures.push(`${route.path} mobile perf ${mobile.performance} < 85`);
  }
  if (desktop.accessibility < summary.gates.accessibilityMin) {
    failures.push(`${route.path} desktop a11y ${desktop.accessibility} < 98`);
  }
  if (mobile.accessibility < summary.gates.accessibilityMin) {
    failures.push(`${route.path} mobile a11y ${mobile.accessibility} < 98`);
  }
}

writeFileSync(resolve(outDir, "performance-summary.json"), JSON.stringify(summary, null, 2));
console.log("\nLighthouse summary:", JSON.stringify(summary, null, 2));

if (failures.length > 0) {
  console.error("Lighthouse gate failures:", failures);
  process.exit(1);
}
