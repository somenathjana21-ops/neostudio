# 04 — Features

Scope is closed. Anything not in this document is not in v1. "Later" ideas go to the bottom of `docs/PROGRESS.md` and stay there.

---

## A. Public site

### A1 — Home `/`
- **Hero**: oversized display type, the studio name broken across lines, an acid highlight block, a rotated availability sticker, a cursor-following blob (pointer devices only, off under reduced motion). Copy from `site_content.home.hero`.
- **Marquee** separator: mono ticker of services.
- **Intro**: a short manifesto paragraph with inline highlighted spans, mirroring the "I am ___, a web and graphic designer" treatment in the reference. Copy from `site_content.home.intro`.
- **Featured work**: 4–6 projects where `is_featured = true`, as a colour-blocked grid, each in its own accent.
- **Team strip**: avatars + names, links to `/team`.
- **CTA band**: full-bleed flare block, one button to `/contact`.

### A2 — Work `/work`
- Grid of all published projects, newest first, honouring `sort_order`.
- Filter by category and tag. Filters are **URL state** (`?category=`, `?tag=`), not React state, so a filtered view is shareable and back-button works.
- Hover: shadow travel plus a cover image swap to the project's second media item.
- Empty filter result gets a real empty state with a "clear filters" action, not a blank grid.

### A3 — Case study `/work/[slug]`
- Full-bleed cover, title, subtitle, and a meta row: client, year, role, category.
- `body_md` rendered as markdown. Sanitise the output — this content is admin-authored but rendering unsanitised HTML from a database is how a compromised admin session becomes stored XSS.
- Media gallery from `project_media` in `sort_order`, with a lightbox (Esc closes, arrows navigate, focus trapped, focus returns to the trigger).
- Prev/next project navigation at the foot.
- `generateStaticParams` over published slugs, revalidated on publish.
- Per-project metadata and OG image.
- A 404 for an unpublished or unknown slug — never a partial render.

### A4 — Team `/team`
- Cards for members with `member_profiles.is_public = true`: avatar, name, headline, skills, socials.
- Selects `member_profiles` joined to `members(display_name)` only. Credential columns never enter this query.

### A5 — Contact `/contact`
- Fields: name, email, company, budget band, message. Zod-validated on the server.
- Honeypot field plus a minimum time-to-submit check. No third-party captcha.
- Writes to `inquiries`. Success replaces the form with a confirmation, does not just toast.
- Studio email and socials shown alongside, from `site_content.contact.blurb`.

### A6 — Global
- Sticky header: logo, nav, an availability pill, a "start a project" button.
- Footer: big display CTA, nav repeat, barcode motif, year.
- `/styleguide` — noindex, excluded from sitemap, never deleted.
- Custom `not-found.tsx` and `error.tsx`, both in the design language.
- `robots.txt`, `sitemap.xml` (published projects only), OG images.

---

## B. Team panel `/panel`

All routes require `requireMember()`. Admin-only routes additionally require `requireAdmin()`.

### B1 — Login `/login`
Per `docs/04-AUTH-SPEC.md` §8.

### B2 — Dashboard `/panel`
- Greeting with the member's name and their own last login time.
- Counts: active clients, unread-since-last-visit messages, unpublished projects, new inquiries.
- Recent activity from `audit_log`, human-phrased ("Priya published *Syndicate*"), not raw rows.

### B3 — Clients `/panel/clients`
- List with search, status filter, and each client's accent colour on the card.
- Create / edit / archive. Archive is the default "remove" — hard delete is admin-only and asks for typed confirmation of the client name.
- Any member can create a client. Any member can see all clients — this is a small collective, not a permissions maze.

### B4 — Client vault `/panel/clients/[id]`
The core of the panel. A chat-style window scoped to one client, where the team dumps anything useful.

- **Stream**: messages oldest→newest, grouped by day, each showing author, time, and content. Own messages align differently but are not visually privileged.
- **Composer**: multiline textarea, Enter sends, Shift+Enter newlines, paste-to-upload for images, drag-and-drop file zone, and a link-detect that stores `kind = 'link'` with a preview card.
- **Attachments**: images render inline as thumbnails opening into the lightbox; other files render as a labelled row with size and a download action. Every URL is minted server-side, signed, 60s TTL, requested on click rather than on render — so a stale page cannot hand out a working link.
- **Pinned panel**: pinned messages in a sidebar above the stream. Any member can pin.
- **Edit / delete**: author-only, within 15 minutes for edit. Delete is soft and renders a tombstone.
- **Polling**: every 4s while the tab is visible, paused otherwise, sending the newest known message id. Optimistic append on send with reconciliation and a clear failed-to-send state with retry.
- **Client sidebar**: contact details, status, notes, and a shortcut to convert notes into a project draft.

### B5 — Portfolio admin `/panel/portfolio`
- Table of all projects with status, category, featured flag, and drag-to-reorder writing `sort_order`.
- Editor at `/panel/portfolio/[id]`: all `projects` fields, a markdown editor with live preview, accent colour picker limited to the nine `SurfaceKey` values, and slug auto-generation from title with a manual override and a uniqueness check.
- Media manager: multi-upload with progress, drag-to-reorder, per-image caption, and **required alt text** — the form does not submit an image without it.
- Publish toggle with a preview link that works for unpublished projects for authenticated members only.

### B6 — Site content `/panel/content`
- Form-based editor for each `site_content` key, grouped by page, each field labelled with where it appears.
- Zod-validated against the schema for that key. Reset-to-default per key.

### B7 — Inquiries `/panel/inquiries`
- List of submissions, newest first. Mark as read. One-click "convert to client" creating the `clients` row and linking `converted_client_id`.

### B8 — Team `/panel/team` (admin only)
Per `docs/04-AUTH-SPEC.md` §7. Members list with display name, code prefix, role, active state, last login. Generate, regenerate, deactivate, promote, demote.

### B9 — Panel shell
- Sidebar nav, collapsible, with the current member and a sign-out action.
- Admin-only items hidden **and** server-guarded. Hiding a link is not access control.
- The panel uses the same design system but at lower saturation: paper background, ink structure, accents used for status and per-client colour rather than full-bleed blocks. It should feel like the same studio, working.

---

## C. Cross-cutting requirements

- **Responsive** at 375 / 768 / 1440. The panel is usable on a phone; the vault especially, since people check client notes on the move.
- **Keyboard**: every action reachable, focus visible, modals trapped, Esc closes, focus returns to trigger.
- **Loading**: skeletons matching final layout, never a spinner alone, never a layout shift.
- **Errors**: typed results from Server Actions, human copy, a retry path. No raw error strings surfaced to users.
- **Images**: `next/image` everywhere, explicit dimensions, `alt` always present (`alt=""` for decorative).
- **No `any`** in application code. No `@ts-expect-error` without a comment naming the reason.
