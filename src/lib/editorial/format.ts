// Pure formatting helpers for the editorial public site. No React, no DOM.

export interface EmphasisSegment {
  text: string;
  italic: boolean;
}

/**
 * Parse `*emphasis*` markers (single asterisks) into plain segments.
 * Panel-safe: returns data only — renderers must map segments to React
 * nodes (<em>) and never use dangerouslySetInnerHTML. An unclosed `*`
 * is rendered literally; nested markup stays plain text.
 */
export function parseItalicEmphasis(text: string): EmphasisSegment[] {
  const segments: EmphasisSegment[] = [];
  const pattern = /\*([^*]+)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      segments.push({ text: text.slice(last, match.index), italic: false });
    }
    segments.push({ text: match[1], italic: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    segments.push({ text: text.slice(last), italic: false });
  }
  return segments.length > 0 ? segments : [{ text, italic: false }];
}

/** "Selected work" / "Selected work, 2026" / "Selected work, 2024 — 2026". */
export function formatYearRange(
  years: Array<number | string | null | undefined>,
): string {
  const valid = years
    .map((y) => (typeof y === "string" ? Number.parseInt(y, 10) : y))
    .filter((y): y is number => typeof y === "number" && Number.isFinite(y));
  if (valid.length === 0) return "Selected work";
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  return min === max ? `Selected work, ${min}` : `Selected work, ${min} — ${max}`;
}

export type AspectStrategy =
  | { kind: "known"; ratio: number }
  | { kind: "unknown" };

/** Derive a plate aspect strategy from optional media dimensions. */
export function getAspectStrategy(
  width?: number | null,
  height?: number | null,
): AspectStrategy {
  if (width && height && width > 0 && height > 0) {
    return { kind: "known", ratio: width / height };
  }
  return { kind: "unknown" };
}

/** Padded index label, e.g. 2 of 5 → "02". */
export function formatIndex(index: number): string {
  return String(index).padStart(2, "0");
}

/**
 * Return a clean, readable summary for public cards/overlays, guarding against
 * single-character or stub drafts (e.g. "S") by falling back to subtitle.
 */
export function cleanProjectSummary(
  summary: string | null | undefined,
  subtitle?: string | null | undefined,
  fallback?: string,
): string | null {
  const trimmedSummary = summary?.trim() ?? "";
  if (trimmedSummary.length >= 12) return trimmedSummary;
  const trimmedSubtitle = subtitle?.trim() ?? "";
  if (trimmedSubtitle.length >= 4) return trimmedSubtitle;
  if (trimmedSummary.length >= 4) return trimmedSummary;
  return fallback ?? null;
}

/** Clean a member headline string (trim, normalize comma spacing). */
export function formatMemberHeadline(headline: string | null | undefined): string | null {
  if (!headline) return null;
  const cleaned = headline
    .trim()
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s{2,}/g, " ");
  return cleaned.length > 0 ? cleaned : null;
}

/** Validate an external social URL, allowing only http(s) and mailto schemes. */
export function safeExternalHref(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}
