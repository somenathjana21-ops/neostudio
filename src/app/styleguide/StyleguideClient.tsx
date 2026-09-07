"use client";

import { useState, useRef } from "react";
import { COLOR_TOKENS, SURFACES, type SurfaceKey } from "@/lib/shared/palette";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Toggle } from "@/components/ui/Toggle";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { Tabs } from "@/components/ui/Tabs";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Sticker } from "@/components/ui/Sticker";
import { Marquee } from "@/components/ui/Marquee";
import { Barcode } from "@/components/ui/Barcode";
import { HalftoneBlock } from "@/components/ui/HalftoneBlock";
import { TapeStrip } from "@/components/ui/TapeStrip";
import { CursorBlob } from "@/components/ui/CursorBlob";
import { NoiseOverlay } from "@/components/ui/NoiseOverlay";
import { OutlineText } from "@/components/ui/OutlineText";

export function StyleguideClient() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSurface, setModalSurface] = useState<SurfaceKey>("paper");
  const modalTriggerRef = useRef<HTMLButtonElement>(null);

  const [toggleActive, setToggleActive] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [showToast, setShowToast] = useState(true);

  const surfaceKeys = Object.keys(SURFACES) as SurfaceKey[];

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] p-4 sm:p-6 md:p-12 relative overflow-x-hidden flex flex-col gap-16">
      <CursorBlob />
      <NoiseOverlay opacity={0.03} />

      {/* Header */}
      <header className="border-b-[5px] border-[var(--ink)] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-full overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <Tag surface="acid" pill={false}>DOC:STYLEGUIDE</Tag>
            <Tag surface="paper" pill={true}>NOINDEX</Tag>
          </div>
          <h1
            style={{ fontFamily: "var(--font-display)" }}
            className="text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight break-words"
          >
            Design System
          </h1>
          <p className="font-mono text-xs sm:text-sm tracking-widest uppercase mt-2 text-[var(--smoke)]">
            NEO-BRUTALIST TOKEN VOCABULARY & COMPONENT SUITE
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <Barcode height={32} width={140} />
          <span className="font-mono text-xs text-[var(--smoke)]">SPEC REV 1.0.0</span>
        </div>
      </header>

      {/* 1. Color Tokens */}
      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between border-b-[3px] border-[var(--ink)] pb-2">
          <h2 style={{ fontFamily: "var(--font-display)" }} className="text-3xl uppercase">
            01. Palette Tokens
          </h2>
          <span className="font-mono text-xs uppercase font-bold tracking-widest">10 TOKENS</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          {COLOR_TOKENS.map((token) => (
            <div
              key={token.name}
              style={{ border: "var(--border)", boxShadow: "var(--shadow-sm)" }}
              className="flex flex-col bg-[var(--paper)]"
            >
              <div
                style={{ backgroundColor: token.var }}
                className="h-24 w-full border-b-[3px] border-[var(--ink)]"
              />
              <div className="p-3 font-mono">
                <p className="font-bold text-sm">{token.name}</p>
                <p className="text-xs text-[var(--smoke)] mt-1">{token.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Legal Surface Pairings & Contrast */}
      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between border-b-[3px] border-[var(--ink)] pb-2">
          <h2 style={{ fontFamily: "var(--font-display)" }} className="text-3xl uppercase">
            02. Legal Surface Pairings
          </h2>
          <span className="font-mono text-xs uppercase font-bold tracking-widest">WCAG AA COMPLIANT</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {surfaceKeys.map((key) => {
            const s = SURFACES[key];
            return (
              <div
                key={key}
                style={{
                  backgroundColor: s.bg,
                  color: s.fg,
                  border: "var(--border)",
                  boxShadow: "var(--shadow-md)",
                }}
                className="p-5 flex flex-col justify-between h-36 font-mono"
              >
                <div className="flex justify-between items-start">
                  <span className="text-lg font-bold uppercase">{s.name}</span>
                  <Tag surface={key === "acid" ? "paper" : "acid"} size="sm">
                    {s.ratio}
                  </Tag>
                </div>
                <div className="flex justify-between items-end text-xs">
                  <span>BG: {key}</span>
                  <span>PASS AA</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Typography Scale */}
      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between border-b-[3px] border-[var(--ink)] pb-2">
          <h2 style={{ fontFamily: "var(--font-display)" }} className="text-3xl uppercase">
            03. Type Scale
          </h2>
          <span className="font-mono text-xs uppercase font-bold tracking-widest">3 FAMILIES</span>
        </div>

        <div
          style={{ border: "var(--border)", boxShadow: "var(--shadow-md)" }}
          className="p-6 bg-[var(--paper)] flex flex-col gap-8 divide-y-[3px] divide-[var(--ink)]"
        >
          <div className="pt-2">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              display-hero: clamp(4rem, 14vw, 13rem)
            </span>
            <div className="display-hero">NEOSTUDIO</div>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              display-xl: clamp(3rem, 9vw, 7rem)
            </span>
            <div className="display-xl">DISRUPTIVE WEB</div>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              display-lg: clamp(2.25rem, 6vw, 4.5rem)
            </span>
            <div className="display-lg">SELECTED CLIENT WORK</div>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              display-md: clamp(1.5rem, 3.5vw, 2.5rem)
            </span>
            <div className="display-md">ARCHITECTURAL DESIGN IN INK</div>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              body-lg: clamp(1.25rem, 2.2vw, 2rem)
            </span>
            <p className="body-lg max-w-3xl">
              We are an autonomous collective of engineers and designers building loud,
              uncompromising digital experiences.
            </p>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              body-base: 1rem (Space Grotesk)
            </span>
            <p className="body-base max-w-2xl">
              The dominant risk is a member sharing their code, deliberately or by pasting it into
              a group chat. Rate limiting and bearer discipline mitigate unauthorized access.
            </p>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs uppercase text-[var(--smoke)] block mb-1">
              label-mono: 0.75rem (JetBrains Mono)
            </span>
            <p className="label-mono">AUTH:BEARER // SHA256 // ENCRYPTED // REVOCABLE</p>
          </div>
        </div>
      </section>

      {/* 4. Motifs */}
      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between border-b-[3px] border-[var(--ink)] pb-2">
          <h2 style={{ fontFamily: "var(--font-display)" }} className="text-3xl uppercase">
            04. Graphic Motifs
          </h2>
          <span className="font-mono text-xs uppercase font-bold tracking-widest">8 MOTIFS</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card surface="paper">
            <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
              STICKER & TAPESTRIP & OUTLINE TEXT
            </h3>
            <div className="relative p-6 border-[3px] border-dashed border-[var(--ink)] flex flex-col items-center justify-center min-h-[160px] overflow-hidden">
              <TapeStrip className="absolute -top-2 left-6" />
              <Sticker rotation={-6} surface="acid">AVAILABLE FOR PROJECTS</Sticker>
              <div className="mt-4">
                <OutlineText as="h3" strokeWidth={2} className="text-3xl font-black uppercase">
                  OUTLINE MOTIF
                </OutlineText>
              </div>
            </div>
          </Card>

          <Card surface="paper">
            <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
              HALFTONE & BARCODE
            </h3>
            <div className="flex flex-col gap-4 items-center justify-center p-6 border-[3px] border-dashed border-[var(--ink)] min-h-[160px]">
              <Barcode height={40} width={200} />
              <HalftoneBlock height={60} dotColor="ink" />
            </div>
          </Card>
        </div>

        <div className="border-[3px] border-[var(--ink)] overflow-hidden">
          <Marquee items={["BRANDING", "NEXT.JS APP ROUTER", "POSTGRESQL", "DESIGN SYSTEMS", "FULL STACK"]} />
        </div>
      </section>

      {/* 5. Primitives */}
      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between border-b-[3px] border-[var(--ink)] pb-2">
          <h2 style={{ fontFamily: "var(--font-display)" }} className="text-3xl uppercase">
            05. UI Primitives
          </h2>
          <span className="font-mono text-xs uppercase font-bold tracking-widest">14 PRIMITIVES</span>
        </div>

        {/* Buttons */}
        <Card surface="paper">
          <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
            BUTTONS (SHADOW TRAVEL ON HOVER)
          </h3>
          <div className="flex flex-wrap gap-4 items-center">
            <Button variant="solid" surface="acid" size="lg">Solid Acid LG</Button>
            <Button variant="solid" surface="flare" size="md">Solid Flare MD</Button>
            <Button variant="solid" surface="electric" size="sm">Solid Electric SM</Button>
            <Button variant="outline" size="md">Outline Button</Button>
            <Button variant="ghost" size="md">Ghost Button</Button>
            <Button variant="solid" disabled size="md">Disabled</Button>
          </div>
        </Card>

        {/* Tags */}
        <Card surface="paper">
          <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
            TAGS (PILL & BOX)
          </h3>
          <div className="flex flex-wrap gap-3 items-center">
            <Tag surface="acid" pill={true}>Pill Acid</Tag>
            <Tag surface="bubble" pill={true}>Pill Bubble</Tag>
            <Tag surface="aqua" pill={false}>Square Aqua</Tag>
            <Tag surface="lemon" pill={false}>Square Lemon</Tag>
            <Tag surface="paper" pill={true} interactive={true}>Interactive Tag</Tag>
            <Tag surface="paper" pill={true} active={true}>Active Tag</Tag>
          </div>
        </Card>

        {/* Form Controls */}
        <Card surface="paper">
          <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
            FORM CONTROLS (FIELD, TEXTAREA, SELECT, TOGGLE)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field
              id="sg-field-1"
              label="Standard Field"
              placeholder="NEO-XXXXXX-YYYYYYYYYYYYYYYY"
              hint="Crockford base32 format"
            />
            <Field
              id="sg-field-2"
              label="Field With Error"
              defaultValue="invalid-input"
              error="That code isn't valid."
            />
            <Select
              id="sg-select-1"
              label="Select Menu"
              options={[
                { value: "lead", label: "Status: Lead" },
                { value: "active", label: "Status: Active" },
                { value: "won", label: "Status: Won" },
              ]}
            />
            <div className="flex flex-col justify-center pt-2">
              <Toggle
                id="sg-toggle-1"
                label="Reduced Motion Emulation"
                checked={toggleActive}
                onChange={setToggleActive}
              />
            </div>
            <div className="md:col-span-2">
              <Textarea
                id="sg-textarea-1"
                label="Textarea Area"
                placeholder="Write message or markdown body..."
                rows={3}
              />
            </div>
          </div>
        </Card>

        {/* Tabs & Avatars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card surface="paper">
            <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
              TABS (KEYBOARD ACCESSIBLE)
            </h3>
            <Tabs
              tabs={[
                { id: "all", label: "All Projects" },
                { id: "brand", label: "Branding" },
                { id: "web", label: "Web Systems" },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
            <p className="font-mono text-xs mt-4">Selected tab id: [{activeTab}]</p>
          </Card>

          <Card surface="paper">
            <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
              AVATARS (ROUND & SQUARE WITH FALLBACK INITIALS)
            </h3>
            <div className="flex items-center gap-4">
              <Avatar alt="Priya Patel" name="Priya Patel" size="lg" surface="acid" shape="circle" />
              <Avatar alt="Alex Vance" name="Alex Vance" size="md" surface="electric" shape="circle" />
              <Avatar alt="Marcus Bell" name="Marcus Bell" size="sm" surface="bubble" shape="square" />
            </div>
          </Card>
        </div>

        {/* Toast, Skeletons, Modal Trigger */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card surface="paper">
            <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
              TOAST ALERTS
            </h3>
            {showToast ? (
              <Toast
                kind="success"
                title="Code Verified"
                message="Session minted with 7-day duration."
                onDismiss={() => setShowToast(false)}
              />
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowToast(true)}>
                Reopen Toast
              </Button>
            )}
          </Card>

          <Card surface="paper">
            <h3 className="font-mono text-xs uppercase font-bold text-[var(--smoke)] mb-4">
              SKELETONS (ZERO BORDER RADIUS)
            </h3>
            <div className="flex flex-col gap-3">
              <Skeleton height={28} width="70%" />
              <Skeleton height={18} width="100%" />
              <Skeleton height={18} width="90%" />
            </div>
          </Card>
        </div>

        {/* Modal Demonstration */}
        <Card surface="paper">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-mono text-sm uppercase font-bold">
                MODAL DIALOG (FOCUS TRAP, ESC TO CLOSE, FOCUS RETURN)
              </h3>
              <p className="text-xs text-[var(--smoke)] mt-1 font-mono">
                Verify focus trapping inside dialog and restoration to trigger upon close.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                ref={modalTriggerRef}
                variant="solid"
                surface="acid"
                onClick={() => {
                  setModalSurface("paper");
                  setIsModalOpen(true);
                }}
              >
                Test Modal Dialog
              </Button>
            </div>
          </div>

          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Focus Trap Verification"
            surface={modalSurface}
            triggerRef={modalTriggerRef}
          >
            <div className="flex flex-col gap-4 font-mono text-sm">
              <p>
                Focus has been trapped within this dialog. Press <kbd className="bg-[var(--ink)] text-[var(--paper)] px-1.5 py-0.5">Tab</kbd> to cycle through interactive controls, or <kbd className="bg-[var(--ink)] text-[var(--paper)] px-1.5 py-0.5">Esc</kbd> to close.
              </p>
              <Field id="modal-test-input" label="Interactive Input" placeholder="Type here..." />
              <div className="flex justify-end gap-3 mt-4">
                <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="solid" surface="acid" size="sm" onClick={() => setIsModalOpen(false)}>
                  Confirm Action
                </Button>
              </div>
            </div>
          </Modal>
        </Card>

        {/* Empty State & Error State */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EmptyState
            title="No Projects Found"
            description="There are no projects matching the active category filter."
            actionLabel="Reset Filters"
            onAction={() => setActiveTab("all")}
          />

          <ErrorState
            title="Rate Limit Exceeded"
            description="Too many failed authentication attempts. Please wait 15 minutes."
            retryLabel="Acknowledge"
            onRetry={() => {}}
          />
        </div>
      </section>
    </div>
  );
}
