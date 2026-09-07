---
name: a11y-audit
description: Audits a web interface for accessibility and usability — colour contrast against a fixed palette, focus visibility and order, touch target size, motion safety, form labelling, image alternatives, heading hierarchy, and loading and error states. Use when reviewing UI, checking WCAG compliance, verifying keyboard navigation, or before shipping a page. Does not judge visual style.
---

# Accessibility Audit

Checks whether a user *can perceive, reach, understand and operate* the interface. It does **not** judge whether the design is tasteful, restrained or on-trend — that is the art director's job, and this project's aesthetic is deliberately loud.

The line: if a finding is about capability, it is in scope. If it is about taste, it is not. Never report "too saturated", "too busy" or "too heavy".

## Contrast

This project uses a fixed palette with one legal text colour per surface. Verified ratios:

| Surface | Legal text | Ratio |
|---|---|---|
| acid `#C9F227` | ink | 14.9:1 |
| lemon `#FFD400` | ink | 12.1:1 |
| aqua `#14CFC4` | ink | 9.8:1 |
| bubble `#FF64A5` | ink | 6.9:1 |
| flare `#FF4A1C` | ink | 5.7:1 |
| electric `#2B4BFF` | paper | 5.9:1 |
| violet `#7A3CF0` | paper | 5.7:1 |
| ink `#0B0B0B` | paper | 16.4:1 |

Illegal pairings and their real ratios: acid+paper 1.4:1, bubble+paper 2.8:1, aqua+paper 2.0:1, lemon+paper 1.7:1, electric+ink 2.4:1, violet+ink 2.4:1. `flare` with paper text is 3.4:1 — legal only for display type at 32px or larger. `smoke` on paper is 3.1:1 — large text and disabled states only, never body copy.

Report the measured ratio and the required one. Name the `SurfaceKey` to switch to, never a hex value.

## Keyboard and focus

Every interactive element reachable by Tab. Focus visible at every stop against every surface colour. Order follows visual order. Modals trap focus, close on Esc, and return focus to the trigger. A skip link exists and works.

## Targets

44×44 CSS pixels minimum, including padding. Where a control looks smaller, it must be padded out with a transparent box.

## Motion

Everything stops under `prefers-reduced-motion: reduce`, including JS-driven marquees — a CSS-only fix does not stop an infinite animation clipped to 0.01ms. No animation over 500ms on an interaction. Nothing moving in the periphery while body copy is being read.

## Forms

Every field has a programmatic label. Hints and errors are wired with `aria-describedby`. Invalid fields carry `aria-invalid`. Errors are announced with `role="alert"`, say what happened and what to try, and never rely on colour alone.

## Images and structure

Meaningful images have real `alt`. Decorative motifs — stickers, barcodes, halftone, tape, blobs — carry `aria-hidden="true"` and are keyboard-unreachable. One `h1` per page, no skipped heading levels, landmark regions present.

## States

Loading states are skeletons matching the final layout, never a bare spinner, never a layout shift. Empty states say what to do next, not "no data found".

## Severity

**Critical** — blocks task completion, or fails WCAG AA on primary content.
**Major** — significant friction, or an AA failure on secondary content.
**Minor** — polish.

Report file and line, the concrete measurement, and the specific fix.
