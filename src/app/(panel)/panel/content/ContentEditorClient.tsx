"use client";

import React, { useState } from "react";
import {
  DEFAULT_SITE_CONTENT,
  type ContentKey,
} from "@/lib/shared/content";
import {
  updateSiteContentAction,
  resetSiteContentAction,
} from "@/lib/server/actions/content";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

interface ContentEditorClientProps {
  initialContent: typeof DEFAULT_SITE_CONTENT;
}

export default function ContentEditorClient({
  initialContent,
}: ContentEditorClientProps) {
  const [content, setContent] = useState(initialContent);
  const [activeGroup, setActiveGroup] = useState<"header" | "home" | "about" | "contact" | "footer" | "testimonials">("header");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function handleSaveKey<K extends ContentKey>(key: K, value: unknown) {
    setSavingKey(key);
    setAlert(null);

    try {
      const res = await updateSiteContentAction(key, value);
      if (res.ok) {
        setAlert({ type: "success", message: `Saved "${key}" successfully.` });
      } else {
        setAlert({ type: "error", message: res.error });
      }
    } catch {
      setAlert({ type: "error", message: `Failed to save ${key}.` });
    } finally {
      setSavingKey(null);
    }
  }

  async function handleResetKey<K extends ContentKey>(key: K) {
    const confirm = window.confirm(`Reset "${key}" to system defaults?`);
    if (!confirm) return;

    setSavingKey(key);
    setAlert(null);

    try {
      const res = await resetSiteContentAction(key);
      if (res.ok) {
        setContent((prev) => ({ ...prev, [key]: res.data }));
        setAlert({ type: "success", message: `Reset "${key}" to defaults.` });
      } else {
        setAlert({ type: "error", message: res.error });
      }
    } catch {
      setAlert({ type: "error", message: `Failed to reset ${key}.` });
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-paper p-4 sm:p-8">
      {/* Header */}
      <div className="mb-8 border-b-3 border-ink pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase font-bold text-muted tracking-wider">
                EDITORIAL ENGINE
              </span>
              <Tag surface="acid" size="sm">
                PUBLIC COPY
              </Tag>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-ink tracking-tight mt-1">
              SITE CONTENT EDITOR
            </h1>
            <p className="font-mono text-xs text-muted mt-1">
              Live copy for public pages. Changes take effect on next revalidation. Every key can be restored to canonical defaults.
            </p>
          </div>

          <div className="hidden sm:block">
            <Barcode height={30} width={130} />
          </div>
        </div>
      </div>

      {/* Alert banner */}
      {alert && (
        <div
          role="alert"
          className={`mb-6 flex items-center justify-between border-3 border-ink p-3.5 font-mono text-xs font-bold shadow-[3px_3px_0_0_var(--color-ink)] ${
            alert.type === "success"
              ? "bg-aqua text-ink"
              : "bg-danger text-paper"
          }`}
        >
          <span>{alert.type === "success" ? "✓" : "⚠"} {alert.message}</span>
          <button
            type="button"
            onClick={() => setAlert(null)}
            className="uppercase underline hover:opacity-80 cursor-pointer ml-4 min-h-[44px] inline-flex items-center px-2"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Group Navigation */}
      <div className="mb-6 flex flex-wrap border-b-3 border-ink gap-2 font-mono text-xs font-bold uppercase">
        <button
          type="button"
          onClick={() => setActiveGroup("header")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeGroup === "header" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          1. HEADER & BADGE (`site.header`)
        </button>
        <button
          type="button"
          onClick={() => setActiveGroup("home")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeGroup === "home" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          2. HOMEPAGE (`home.*`)
        </button>
        <button
          type="button"
          onClick={() => setActiveGroup("about")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeGroup === "about" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          3. MANIFESTO (`about.*`)
        </button>
        <button
          type="button"
          onClick={() => setActiveGroup("contact")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeGroup === "contact" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          4. CONTACT (`contact.*`)
        </button>
        <button
          type="button"
          onClick={() => setActiveGroup("footer")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeGroup === "footer" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          5. GLOBAL FOOTER (`footer.*`)
        </button>
        <button
          type="button"
          onClick={() => setActiveGroup("testimonials")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeGroup === "testimonials" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          6. TESTIMONIALS (`home.testimonials`)
        </button>
      </div>

      {/* ------------------------------------------------------------- HEADER */}
      {activeGroup === "header" && (
        <div className="space-y-6 max-w-4xl">
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  TOP NAVIGATION BADGE (`site.header`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays in the sticky top header bar across all public site pages
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("site.header")}
                disabled={savingKey === "site.header"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            <div>
              <label htmlFor="site-header-badge" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                TOP AVAILABILITY BADGE TEXT
              </label>
              <input
                id="site-header-badge"
                type="text"
                value={content["site.header"].badgeText}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "site.header": { ...content["site.header"], badgeText: e.target.value },
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink uppercase"
                placeholder="AVAILABLE FOR Q3/Q4"
              />
              <span className="block font-mono text-[10px] text-muted mt-2">
                Header Live Preview:
              </span>
              <div className="mt-2 inline-flex items-center gap-2 border-2 border-ink bg-paper-dark px-3 py-1 font-mono text-[11px] font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-acid border border-ink animate-pulse" />
                <span>{content["site.header"].badgeText || "AVAILABLE FOR Q3/Q4"}</span>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="button"
                variant="solid"
                size="sm"
                onClick={() => handleSaveKey("site.header", content["site.header"])}
                disabled={savingKey === "site.header"}
                className="font-mono text-xs font-bold"
              >
                {savingKey === "site.header" ? "SAVING..." : "SAVE HEADER BADGE →"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- HOMEPAGE */}
      {activeGroup === "home" && (
        <div className="space-y-8 max-w-4xl">
          {/* home.hero */}
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  HOMEPAGE HERO (`home.hero`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays in oversized Archivo Black display typography on `/`
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("home.hero")}
                disabled={savingKey === "home.hero"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="home-hero-line1" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  LINE 1
                </label>
                <input
                  id="home-hero-line1"
                  type="text"
                  value={content["home.hero"].line1}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.hero": { ...content["home.hero"], line1: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-display text-sm uppercase text-ink"
                />
              </div>

              <div>
                <label htmlFor="home-hero-line2" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  LINE 2
                </label>
                <input
                  id="home-hero-line2"
                  type="text"
                  value={content["home.hero"].line2}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.hero": { ...content["home.hero"], line2: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-display text-sm uppercase text-ink"
                />
              </div>

              <div>
                <label htmlFor="home-hero-line3" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  LINE 3
                </label>
                <input
                  id="home-hero-line3"
                  type="text"
                  value={content["home.hero"].line3}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.hero": { ...content["home.hero"], line3: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-display text-sm uppercase text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="home-hero-sticker" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  AVAILABILITY STICKER
                </label>
                <input
                  id="home-hero-sticker"
                  type="text"
                  value={content["home.hero"].sticker}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.hero": { ...content["home.hero"], sticker: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs uppercase text-ink"
                />
              </div>

              <div>
                <label htmlFor="home-hero-meta" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  STUDIO META BADGE
                </label>
                <input
                  id="home-hero-meta"
                  type="text"
                  value={content["home.hero"].metaLabel}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.hero": { ...content["home.hero"], metaLabel: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs uppercase text-ink"
                />
              </div>
            </div>

            <div className="border-t border-ink/20 pt-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase text-ink block">
                  TOP HEADER AVAILABILITY BADGE
                </span>
                <span className="font-mono text-[10px] text-muted">
                  The &ldquo;AVAILABLE FOR Q3/Q4&rdquo; badge in the top navbar can be customized under the{" "}
                  <button
                    type="button"
                    onClick={() => setActiveGroup("header")}
                    className="underline text-electric font-bold hover:text-ink cursor-pointer"
                  >
                    1. HEADER & BADGE TAB
                  </button>
                  .
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="solid"
              size="sm"
              onClick={() => handleSaveKey("home.hero", content["home.hero"])}
              disabled={savingKey === "home.hero"}
              className="font-mono text-xs font-bold"
            >
              {savingKey === "home.hero" ? "SAVING..." : "SAVE HERO COPY →"}
            </Button>
          </div>

          {/* home.intro */}
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  HOMEPAGE INTRO & MANIFESTO SNIPPET (`home.intro`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays beneath the hero ticker on `/`
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("home.intro")}
                disabled={savingKey === "home.intro"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            <div>
              <label htmlFor="home-intro-paragraph" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                INTRO PARAGRAPH
              </label>
              <textarea
                id="home-intro-paragraph"
                rows={3}
                value={content["home.intro"].paragraph}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "home.intro": { ...content["home.intro"], paragraph: e.target.value },
                  })
                }
                className="w-full border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="home-intro-highlights" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                HIGHLIGHTED SPANS (COMMA SEPARATED)
              </label>
              <input
                id="home-intro-highlights"
                type="text"
                value={content["home.intro"].highlights.join(", ")}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "home.intro": {
                      ...content["home.intro"],
                      highlights: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    },
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
              />
            </div>

            <Button
              type="button"
              variant="solid"
              size="sm"
              onClick={() => handleSaveKey("home.intro", content["home.intro"])}
              disabled={savingKey === "home.intro"}
              className="font-mono text-xs font-bold"
            >
              {savingKey === "home.intro" ? "SAVING..." : "SAVE INTRO COPY →"}
            </Button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- ABOUT */}
      {activeGroup === "about" && (
        <div className="space-y-6 max-w-4xl">
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  ABOUT MANIFESTO (`about.manifesto`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays on the collective overview and studio statement
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("about.manifesto")}
                disabled={savingKey === "about.manifesto"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            <div>
              <label htmlFor="about-manifesto-title" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                MANIFESTO TITLE
              </label>
              <input
                id="about-manifesto-title"
                type="text"
                value={content["about.manifesto"].title}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "about.manifesto": { ...content["about.manifesto"], title: e.target.value },
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-display text-sm uppercase text-ink"
              />
            </div>

            <div>
              <label htmlFor="about-manifesto-body" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                BODY STATEMENT
              </label>
              <textarea
                id="about-manifesto-body"
                rows={5}
                value={content["about.manifesto"].body}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "about.manifesto": { ...content["about.manifesto"], body: e.target.value },
                  })
                }
                className="w-full border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink leading-relaxed"
              />
            </div>

            <Button
              type="button"
              variant="solid"
              size="sm"
              onClick={() => handleSaveKey("about.manifesto", content["about.manifesto"])}
              disabled={savingKey === "about.manifesto"}
              className="font-mono text-xs font-bold"
            >
              {savingKey === "about.manifesto" ? "SAVING..." : "SAVE MANIFESTO →"}
            </Button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- CONTACT */}
      {activeGroup === "contact" && (
        <div className="space-y-6 max-w-4xl">
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  CONTACT DETAILS & SOCIALS (`contact.blurb`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays on `/contact` beside the inquiry submission form
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("contact.blurb")}
                disabled={savingKey === "contact.blurb"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-blurb-email" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  PRIMARY EMAIL (DIRECT DISPATCH)
                </label>
                <input
                  id="contact-blurb-email"
                  type="email"
                  value={content["contact.blurb"].email}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "contact.blurb": { ...content["contact.blurb"], email: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                  placeholder="hello@neostudio.dev"
                />
              </div>

              <div>
                <label htmlFor="contact-blurb-secondary-email" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  SECONDARY EMAIL (COMMISSIONS / PRESS)
                </label>
                <input
                  id="contact-blurb-secondary-email"
                  type="email"
                  value={content["contact.blurb"].secondaryEmail ?? ""}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "contact.blurb": { ...content["contact.blurb"], secondaryEmail: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                  placeholder="commissions@neostudio.dev"
                />
              </div>

              <div>
                <label htmlFor="contact-blurb-location" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  STUDIO HUBS / TIMEZONE
                </label>
                <input
                  id="contact-blurb-location"
                  type="text"
                  value={content["contact.blurb"].location}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "contact.blurb": { ...content["contact.blurb"], location: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-sans text-xs text-ink"
                />
              </div>

              <div>
                <label htmlFor="contact-blurb-telegram" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  TELEGRAM HANDLE
                </label>
                <input
                  id="contact-blurb-telegram"
                  type="text"
                  value={content["contact.blurb"].telegram}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "contact.blurb": { ...content["contact.blurb"], telegram: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                />
              </div>

              <div>
                <label htmlFor="contact-blurb-twitter" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  TWITTER / X HANDLE
                </label>
                <input
                  id="contact-blurb-twitter"
                  type="text"
                  value={content["contact.blurb"].twitter}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "contact.blurb": { ...content["contact.blurb"], twitter: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                />
              </div>

              <div>
                <label htmlFor="contact-blurb-github" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  GITHUB HANDLE
                </label>
                <input
                  id="contact-blurb-github"
                  type="text"
                  value={content["contact.blurb"].github}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "contact.blurb": { ...content["contact.blurb"], github: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                />
              </div>
            </div>

            <Button
              type="button"
              variant="solid"
              size="sm"
              onClick={() => handleSaveKey("contact.blurb", content["contact.blurb"])}
              disabled={savingKey === "contact.blurb"}
              className="font-mono text-xs font-bold"
            >
              {savingKey === "contact.blurb" ? "SAVING..." : "SAVE CONTACT INFO →"}
            </Button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- FOOTER */}
      {activeGroup === "footer" && (
        <div className="space-y-6 max-w-4xl">
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  GLOBAL FOOTER CTA (`footer.cta`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays at the foot of all public site routes
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("footer.cta")}
                disabled={savingKey === "footer.cta"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            <div>
              <label htmlFor="footer-cta-headline" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                CALLOUT HEADLINE
              </label>
              <input
                id="footer-cta-headline"
                type="text"
                value={content["footer.cta"].headline}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "footer.cta": { ...content["footer.cta"], headline: e.target.value },
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-display text-sm uppercase text-ink"
              />
            </div>

            <div>
              <label htmlFor="footer-cta-subheading" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                SUBHEADING
              </label>
              <input
                id="footer-cta-subheading"
                type="text"
                value={content["footer.cta"].subheading}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "footer.cta": { ...content["footer.cta"], subheading: e.target.value },
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-sans text-xs text-ink"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="footer-cta-button" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  BUTTON ACTION LABEL
                </label>
                <input
                  id="footer-cta-button"
                  type="text"
                  value={content["footer.cta"].buttonText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "footer.cta": { ...content["footer.cta"], buttonText: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs uppercase text-ink"
                />
              </div>

              <div>
                <label htmlFor="footer-cta-year" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  COPYRIGHT YEAR
                </label>
                <input
                  id="footer-cta-year"
                  type="text"
                  value={content["footer.cta"].year}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "footer.cta": { ...content["footer.cta"], year: e.target.value },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                />
              </div>
            </div>

            <Button
              type="button"
              variant="solid"
              size="sm"
              onClick={() => handleSaveKey("footer.cta", content["footer.cta"])}
              disabled={savingKey === "footer.cta"}
              className="font-mono text-xs font-bold"
            >
              {savingKey === "footer.cta" ? "SAVING..." : "SAVE FOOTER CTA →"}
            </Button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- TESTIMONIALS */}
      {activeGroup === "testimonials" && (
        <div className="space-y-8 max-w-4xl">
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-6">
            <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-2 gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  CLIENT ENDORSEMENTS &amp; TESTIMONIALS (`home.testimonials`)
                </span>
                <span className="block font-mono text-[10px] text-muted">
                  Displays on the homepage as a high-voltage client dossier.
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleResetKey("home.testimonials")}
                disabled={savingKey === "home.testimonials"}
              >
                RESET TO DEFAULT
              </Button>
            </div>

            {/* Section Tag & Headline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="testimonials-section-tag" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  SECTION TAG
                </label>
                <input
                  id="testimonials-section-tag"
                  type="text"
                  value={content["home.testimonials"].sectionTag}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.testimonials": {
                        ...content["home.testimonials"],
                        sectionTag: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-mono text-xs text-ink"
                />
              </div>

              <div>
                <label htmlFor="testimonials-headline" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                  SECTION HEADLINE
                </label>
                <input
                  id="testimonials-headline"
                  type="text"
                  value={content["home.testimonials"].headline}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      "home.testimonials": {
                        ...content["home.testimonials"],
                        headline: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-display text-sm uppercase text-ink"
                />
              </div>
            </div>

            <div>
              <label htmlFor="testimonials-subheading" className="block font-mono text-[11px] font-bold uppercase text-ink mb-1">
                SUBHEADING
              </label>
              <input
                id="testimonials-subheading"
                type="text"
                value={content["home.testimonials"].subheading}
                onChange={(e) =>
                  setContent({
                    ...content,
                    "home.testimonials": {
                      ...content["home.testimonials"],
                      subheading: e.target.value,
                    },
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2 font-sans text-xs text-ink"
              />
            </div>

            {/* Testimonials List */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between border-b border-ink pb-1">
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  TESTIMONIAL CARDS ({content["home.testimonials"].items.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newItem = {
                      id: `t_${Date.now()}`,
                      quote: "Outstanding design leadership and uncompromising engineering rigor.",
                      author: "NEW CLIENT",
                      role: "FOUNDER",
                      company: "VENTURE CORP",
                      accent: "acid" as SurfaceKey,
                      rating: "5.0",
                    };
                    setContent({
                      ...content,
                      "home.testimonials": {
                        ...content["home.testimonials"],
                        items: [...content["home.testimonials"].items, newItem],
                      },
                    });
                  }}
                  className="border border-ink bg-acid px-3 py-1 font-mono text-xs font-bold uppercase text-ink shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper cursor-pointer min-h-[36px]"
                >
                  + ADD TESTIMONIAL
                </button>
              </div>

              {content["home.testimonials"].items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="border-2 border-ink bg-paper-dark p-4 space-y-3 shadow-[2px_2px_0_0_var(--color-ink)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase text-ink">
                      #{idx + 1} — {item.company || "CONFIDENTIAL"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setContent({
                          ...content,
                          "home.testimonials": {
                            ...content["home.testimonials"],
                            items: content["home.testimonials"].items.filter((_, i) => i !== idx),
                          },
                        });
                      }}
                      className="font-mono text-xs font-bold text-danger uppercase hover:underline cursor-pointer min-h-[32px] px-2"
                    >
                      DELETE ✕
                    </button>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-muted mb-1">
                      QUOTE BODY
                    </label>
                    <textarea
                      rows={3}
                      value={item.quote}
                      onChange={(e) => {
                        const updated = [...content["home.testimonials"].items];
                        updated[idx] = { ...updated[idx], quote: e.target.value };
                        setContent({
                          ...content,
                          "home.testimonials": {
                            ...content["home.testimonials"],
                            items: updated,
                          },
                        });
                      }}
                      className="w-full border border-ink bg-paper p-2 font-sans text-xs text-ink"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] font-bold uppercase text-muted mb-1">
                        AUTHOR
                      </label>
                      <input
                        type="text"
                        value={item.author}
                        onChange={(e) => {
                          const updated = [...content["home.testimonials"].items];
                          updated[idx] = { ...updated[idx], author: e.target.value };
                          setContent({
                            ...content,
                            "home.testimonials": {
                              ...content["home.testimonials"],
                              items: updated,
                            },
                          });
                        }}
                        className="w-full min-h-[36px] border border-ink bg-paper p-1.5 font-mono text-xs text-ink"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-bold uppercase text-muted mb-1">
                        ROLE
                      </label>
                      <input
                        type="text"
                        value={item.role}
                        onChange={(e) => {
                          const updated = [...content["home.testimonials"].items];
                          updated[idx] = { ...updated[idx], role: e.target.value };
                          setContent({
                            ...content,
                            "home.testimonials": {
                              ...content["home.testimonials"],
                              items: updated,
                            },
                          });
                        }}
                        className="w-full min-h-[36px] border border-ink bg-paper p-1.5 font-mono text-xs text-ink"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-bold uppercase text-muted mb-1">
                        COMPANY
                      </label>
                      <input
                        type="text"
                        value={item.company}
                        onChange={(e) => {
                          const updated = [...content["home.testimonials"].items];
                          updated[idx] = { ...updated[idx], company: e.target.value };
                          setContent({
                            ...content,
                            "home.testimonials": {
                              ...content["home.testimonials"],
                              items: updated,
                            },
                          });
                        }}
                        className="w-full min-h-[36px] border border-ink bg-paper p-1.5 font-mono text-xs text-ink"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] font-bold uppercase text-muted mb-1">
                        ACCENT SURFACE
                      </label>
                      <select
                        value={item.accent}
                        onChange={(e) => {
                          const updated = [...content["home.testimonials"].items];
                          updated[idx] = {
                            ...updated[idx],
                            accent: e.target.value as SurfaceKey,
                          };
                          setContent({
                            ...content,
                            "home.testimonials": {
                              ...content["home.testimonials"],
                              items: updated,
                            },
                          });
                        }}
                        className="w-full min-h-[36px] border border-ink bg-paper p-1.5 font-mono text-xs text-ink"
                      >
                        {Object.keys(SURFACES).map((key) => (
                          <option key={key} value={key}>
                            {key.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-bold uppercase text-muted mb-1">
                        RATING
                      </label>
                      <input
                        type="text"
                        value={item.rating || "5.0"}
                        onChange={(e) => {
                          const updated = [...content["home.testimonials"].items];
                          updated[idx] = { ...updated[idx], rating: e.target.value };
                          setContent({
                            ...content,
                            "home.testimonials": {
                              ...content["home.testimonials"],
                              items: updated,
                            },
                          });
                        }}
                        className="w-full min-h-[36px] border border-ink bg-paper p-1.5 font-mono text-xs text-ink"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="solid"
              size="sm"
              onClick={() => handleSaveKey("home.testimonials", content["home.testimonials"])}
              disabled={savingKey === "home.testimonials"}
              className="font-mono text-xs font-bold"
            >
              {savingKey === "home.testimonials" ? "SAVING..." : "SAVE TESTIMONIALS →"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
