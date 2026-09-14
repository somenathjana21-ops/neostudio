# NeoStudio Team Guide

Welcome to NeoStudio. This guide is written for everyone on the team—especially designers and creatives. You do not need to know code, use Git, or open a terminal. Everything you need to do happens in your web browser.

---

## 1. What This Is

NeoStudio is our creative collective. It has two distinct halves: a public portfolio website and a private team panel. The public site lives at [https://neostudio-five.vercel.app](https://neostudio-five.vercel.app). It is our public showcase where prospective clients read about our philosophy, browse our case studies, see who is on the roster, and send us project briefs. It is loud, bold, and intentionally built to look nothing like a corporate template.

The private team panel lives at [https://neostudio-five.vercel.app/panel](https://neostudio-five.vercel.app/panel). This is our shared digital workshop. Behind a private access gate, you use the panel every day to collaborate in client vaults, upload assets, draft and publish portfolio projects, update website copy, and manage team access.

---

## 2. Logging In

To enter the team panel, open the production login gate:

**Login URL:** [https://neostudio-five.vercel.app/login](https://neostudio-five.vercel.app/login)

![NeoStudio Login Gate](screenshots/01-login-screen.png)

### What Your Code Looks Like

You do not have a password or an email login. You have a **personal access code**.

Your code looks like this:
```
NEO-11WVXD-CZPS9WH8XTKKGHQX
```

Every code has three parts separated by hyphens:
1. `NEO` — the studio identifier.
2. A 6-letter team prefix (for example, `11WVXD`).
3. A 16-character secret key.

Codes use letters and numbers, but they leave out characters that look alike (like `0` and `O`, or `1` and `I`), so you never have to guess what a letter is.

### How to Paste Your Code

1. Copy your full code to your clipboard.
2. Click inside the **ACCESS CODE** input box.
3. Paste your code (`Ctrl+V` on Windows, `Cmd+V` on Mac).
4. The input automatically cleans up your text, converts lowercase letters to uppercase, and adds the hyphens for you.
5. If you want to check your characters before submitting, click **[SHOW CODE]** in the top-right corner of the input. Click **[HIDE CODE]** when you are done.
6. Click the large **AUTHENTICATE** button.

Once approved, the site immediately takes you to the panel dashboard at [https://neostudio-five.vercel.app/panel](https://neostudio-five.vercel.app/panel).

![Panel Dashboard](screenshots/03-panel-dashboard.png)

### What Happens on a Wrong Code

If you mistype even one letter, or if your code was turned off by an admin, the input turns red and an alert appears:

> **That code isn't valid.**

The system never tells you whether the first half or the second half was wrong. Double-check your code in your password manager, paste it again, and click **AUTHENTICATE**.

![Login Error and Lockout](screenshots/02-login-error.png)

### What the Lockout Message Means

If you enter the wrong code 5 times in a row within 15 minutes, the security shield activates. You will see an orange and yellow warning:

> **Too many failed attempts. Try again in 15 minutes.**  
> **RATE LIMIT ACTIVE: Retry enabled in 14m 59s**

When this appears, the **AUTHENTICATE** button locks. You cannot log in from your internet connection until the countdown reaches zero. Do not keep clicking or guessing. Wait for the 15-minute timer to clear, or connect to another Wi-Fi network / phone hotspot if you have an urgent deadline.

---

## 3. Code Safety

Your access code is your physical house key. Keep these rules in mind:

- **Anyone holding your code is you.** When you post a note in a client vault, upload an image, or edit a case study, your name appears next to the action. If someone else uses your code, their actions appear under your name in the team audit log.
- **Never paste your code into a group chat.** Do not put it into WhatsApp, Discord channels, Slack, Telegram groups, or email threads.
- **Save it in a password manager.** Store your code in 1Password, Apple Keychain, Bitwarden, or your browser’s secure vault.
- **If your code leaks, tell an admin immediately.** If you paste your code into the wrong window or leave it on a shared screen, ask an admin to regenerate your code right away. Regenerating takes two seconds and instantly kills the old code.
- **There is no "Forgot My Code" button.** The site does not send reset emails. If you lose your code, an admin must generate a new one for you.

---

## 4. Clients

The client directory lives at [https://neostudio-five.vercel.app/panel/clients](https://neostudio-five.vercel.app/panel/clients). This is where all active client relationships and workspaces live.

![Client Workspaces Directory](screenshots/04-clients-list.png)

### Creating a Client Workspace

1. Click the **+ NEW CLIENT** button in the top right.
2. The **CREATE CLIENT WORKSPACE** window opens.

![New Client Modal](screenshots/05-new-client-modal.png)

3. Fill out the fields:
   - **CLIENT OR BRAND NAME** *(Required)*: The official project or client name (for example, `Aethelgard Labs`).
   - **COMPANY (OPTIONAL)**: The parent company or legal entity (for example, `Aethelgard Systems AG`).
   - **CONTACT EMAIL**: The main email address for client communications.
   - **STATUS**: Pick the initial status from the dropdown (default is `Active`).
   - **CARD ACCENT COLOR**: Choose a palette accent for their card and vault (`Acid`, `Bubble`, `Aqua`, `Lemon`, `Electric`, `Flare`, or `Violet`).
   - **INITIAL BRIEF / NOTES**: Add any preliminary context, project goals, or scope summary.
4. Click **CREATE WORKSPACE**. The new workspace appears immediately in your directory.

### What Each Status Means

Every client card shows a status badge:

- **Lead**: Potential client. You are running discovery calls, negotiating budgets, or reviewing brief submissions.
- **Active**: Work is underway. The team is in daily contact and posting assets in the vault.
- **Paused**: Project is on hold (for example, awaiting client sign-off, funding, or feedback).
- **Won**: Pitch or proposal was approved and contracts are signed.
- **Lost**: The project did not move forward.
- **Archived**: The project is finished. The workspace is hidden from your main view to keep the screen clean, but all notes, files, and chat history remain safe.

You can filter your view at any time using the **Status: All ▼** dropdown at the top of the screen.

### When to Archive Rather Than Delete

- **Always choose Archive.** When a project ends, click **ARCHIVE** on the client card. Archiving keeps every message, design link, uploaded PDF, and brief intact for future reference. If the client comes back for a Phase 2 six months later, click **RESTORE** to bring the workspace back.
- **Delete is destructive and permanent.** Clicking **DELETE** permanently erases the client workspace, along with every message and file ever uploaded to their vault. Only admins can delete, and you must type the client's exact name into a confirmation box to proceed. Only use delete for accidental test entries.

---

## 5. The Client Vault

The Client Vault is your daily home. Open it by clicking **OPEN VAULT →** on any client card, or visit its URL:

**Example URL:** [https://neostudio-five.vercel.app/panel/clients/7e073089-1d5f-4838-ae77-d2e4431e6c9d](https://neostudio-five.vercel.app/panel/clients/7e073089-1d5f-4838-ae77-d2e4431e6c9d)

![Client Vault Desktop View](screenshots/06-vault-desktop.png)

The vault is an encrypted stream where the team logs progress, shares design feedback, pastes links, and stores deliverable files. The stream checks for new messages automatically every 4 seconds.

### Posting Notes

At the bottom of the screen is the message composer:

1. Click into the box reading `Record notes, instructions, paste links, or drag files here...`.
2. Type your message.
3. Press **Enter** to send immediately.
4. If you want a line break without sending, hold **Shift** and press **Enter**. You can also click the **SEND →** button.

If you paste a web link (such as a Figma file, GitHub repo, or Notion doc), the vault turns it into a clickable preview card with an **EXTERNAL ↗** badge.

### Uploading Images and Files

You can attach images and files to any note:

1. Click the **ATTACH FILE** button inside the composer, or drag and drop a file straight into the composer box, or paste an image directly from your clipboard (`Ctrl+V` / `Cmd+V`).
2. **File limits:**
   - Images: up to **10MB** (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`).
   - Documents & Archives: up to **25MB** (`.pdf`, `.zip`, `.fig`, `.svg`, etc.).
3. Add an optional message in the text box.
4. Click **SEND →**.

When an image is posted, clicking it opens a full-screen lightbox preview.

### Pinning Key Notes

To keep important instructions or deliverable links visible at all times:

1. Hover over any message in the stream.
2. Click **PIN** (or tap **PIN** on mobile).
3. The message gets an electric-blue border and appears in the top drawer labeled **PINNED DIRECTIVES**.
4. To remove it from the top bar, click **UNPIN**.
5. To collapse the top drawer to save screen space, click **▲ HIDE**. Click **▼ SHOW** to open it again.

### The 15-Minute Edit Window

We all make typos. You can edit any message you posted:

1. Hover over your message and click **EDIT**.
2. Change the text in the inline edit box.
3. Click **SAVE**.

> **Note:** The **EDIT** button only remains visible for **15 minutes** after you send a message. After 15 minutes, the edit window closes and the message becomes a permanent log entry.

### What a Tombstone Means

If you post something by mistake, you can remove it by hovering over your message and clicking **DELETE**.

Because the vault is an audit-safe record of client work, deleting a message does not leave a mysterious blank gap. It leaves a dashed border box called a **tombstone**:

```
[MESSAGE REMOVED BY FOUNDING ADMIN]  11:05 pm
```

The tombstone tells the team who removed the message and when, preserving the timeline of the conversation.

### Why Attachment Links Stop Working After a Minute

When you click on a file or image in the vault to download or preview it, the browser generates a temporary security link from our private storage vault.

This link stays active for exactly **60 seconds (1 minute)**.

This is a deliberate security measure. If you copy a download link and send it in an email or leave it in a browser history, nobody outside the team can use that link later to steal client assets. If a download link stops working, simply click the file button in the vault again to get a fresh 60-second link.

### Using the Vault on Mobile

You can check client updates and post notes from your phone:

![Client Vault Mobile View](screenshots/07-vault-mobile.png)

On mobile screens:
- Tap **[MENU]** in the top right to open the panel navigation.
- Tap **CLIENT INFO i** under the client name to see the client email, ID, and directives.
- Pinned messages sit cleanly at the top of the feed.
- The composer sits docked at the bottom of your screen.

---

## 6. Portfolio

The portfolio manager lives at [https://neostudio-five.vercel.app/panel/portfolio](https://neostudio-five.vercel.app/panel/portfolio). This is where you create case studies for the public site.

![Showcase Projects Directory](screenshots/08-portfolio-list.png)

### Adding a Project

1. Click **+ NEW PROJECT** at the top right of the page.
2. Enter the **Project Title** (for example, `Hyperledger Protocol`).
3. The system automatically creates a clean URL slug (for example, `hyper-ledger`).
4. Select a category (`Web`, `Identity`, or `Protocol`).
5. Click **CREATE PROJECT →**. The project opens in the project editor.

### Working in the Project Editor

The editor has three clear tabs:

![Project Metadata Tab](screenshots/09-portfolio-editor-metadata.png)

#### Tab 1: 1. METADATA & ACCENTS
Here you set the basic information shown on project cards and the case study header:
- **PROJECT TITLE** and **SLUG (URL PATH)**.
- **SUBTITLE**: A short punchy tagline (for example, `Decentralized Settlement Engine`).
- **SUMMARY OVERVIEW**: 1–2 sentences explaining the challenge and outcome.
- **PROJECT ACCENT PALETTE**: Click any of the nine swatches (`Acid`, `Bubble`, `Aqua`, `Lemon`, `Flare`, `Electric`, `Violet`, `Ink`, `Paper`).
- **CATEGORY**, **YEAR**, and **ROLE / SCOPE**.
- **CLIENT NAME** and **EXTERNAL LIVE LINK**.
- **TAGS (COMMA SEPARATED)**: Words like `Protocol, Rust, Design System`.
- **COVER IMAGE URL**: The image that appears on the public work grid.
- **FEATURE ON HOMEPAGE HERO STRIP & SHOWCASE**: Check this box (or click the **★ FEATURED** button in the header bar or directory list) to highlight this project directly on the homepage hero marquee ticker strip and in the featured commissions showcase. (Note: The project must also be published to be visible to public visitors on the homepage.)
- Click **SAVE METADATA CHANGES →**.

#### Tab 2: 2. CASE STUDY (MARKDOWN)
This tab holds the long-form write-up.
- Write your case study using plain text and simple markdown (`# Headings`, `**bold**`, bullet points).
- Click **PREVIEW LIVE 👁** at any time to see how the formatted text looks before saving. Click **EDIT MARKDOWN ✎** to return to writing.
- Click **SAVE MARKDOWN BODY →**.

#### Tab 3: 3. MEDIA & GALLERY
Upload full-width gallery images and UI mockups for the case study.

![Portfolio Media Gallery Manager](screenshots/10-portfolio-editor-media.png)

### Alt Text: Why It Is Required and How to Write It

In the **UPLOAD GALLERY MEDIA** section, you will see this field:

> **ACCESSIBILITY ALT TEXT * REQUIRED**

You cannot upload an image without filling in this box.

#### Why We Require It
Alt text (alternative text) is read out loud by screen readers for clients or collaborators who are blind or low-vision. It is also indexed by search engines and displayed if a slow network fails to load an image. In modern design, accessible work is not optional.

#### How to Write Good Alt Text
Write a short, clear description of what the image actually shows. Imagine describing the picture to someone over the phone.

- **Bad:** `image1.png`
- **Bad:** `design screenshot`
- **Bad:** `cool dark mode graphic`
- **Good:** `Mobile trading interface showing live candlestick chart and lime-green buy button on a dark background.`
- **Good:** `Three business card mockups embossed with the silver foil client logo on textured charcoal paper.`

### Reordering Projects

The order of projects on the public site is completely in your control:
- In the main portfolio list, click the **▲** (Up) or **▼** (Down) buttons next to any project card.
- The order updates instantly on the live public work index at [https://neostudio-five.vercel.app/work](https://neostudio-five.vercel.app/work).
- Inside a project's media gallery, click **MOVE UP ↑** or **MOVE DOWN ↓** on any image card to adjust the gallery image sequence.

### Saved vs. Published

Every project is in one of two states:
- **DRAFT**: The project is saved in the panel. You and the team can edit it, preview it, and refine the copy. It is completely hidden from the public.
- **PUBLISHED**: The project is live for the world to see at `https://neostudio-five.vercel.app/work/[slug]`.

To publish a draft, click the **PUBLISH** button. To take a project down temporarily without losing your work, click **UNPUBLISH**.

---

## 7. Your Profile

Manage your personal presence at [https://neostudio-five.vercel.app/panel/profile](https://neostudio-five.vercel.app/panel/profile).

![Profile Editor](screenshots/11-profile-editor.png)

### Profile Fields

- **OPERATOR DISPLAY NAME (LOCKED)**: Your official team name. Only an admin can change this.
- **HEADLINE / DISCIPLINE (MAX 150)**: Your professional title or focus (for example, `Lead Brand Designer & Type Director`).
- **OPERATOR BIO / MANIFESTO (MAX 1000)**: A short paragraph describing your background and craft.
- **CAPABILITIES & SKILLS (COMMA-SEPARATED)**: Enter your disciplines separated by commas (for example, `Brand Strategy, Type Design, Design Systems, 3D Art`). The site automatically splits these into clean tag badges.
- **AVATAR IMAGE URL (OPTIONAL)**: A direct link to your photo or illustrated avatar.
- **CHANNELS / SOCIALS**: Links to your Twitter/X, GitHub, Telegram, or personal portfolio website.
- **ROSTER SORT ORDER**: A number determining how high up you appear on the team list (lower numbers appear first).

### The Public Toggle and What It Does

At the top of the editor is a switch labeled **PUBLIC ROSTER VISIBILITY**:

- **Turned ON (Green):** Your profile card appears on the public team page at [https://neostudio-five.vercel.app/team](https://neostudio-five.vercel.app/team).
- **Turned OFF:** Your card is hidden from the public site. You still have full access to the private panel.

On the right side of the screen, the **// LIVE ROSTER CARD PREVIEW** box shows you exactly how your card looks to visitors before you hit save.

When you are happy with your changes, click **UPDATE PROFILE DOSSIER →**.

Here is how your profile appears on the live public site:

![Public Team Page](screenshots/12-public-team.png)

---

## 8. Site Content

You do not need a developer to change public website text. You can edit live headlines, descriptions, and contact instructions directly at [https://neostudio-five.vercel.app/panel/content](https://neostudio-five.vercel.app/panel/content).

![Site Content Editor](screenshots/13-site-content-editor.png)

### Which Field Changes Which Public Element

The editor is divided into four tabs:

#### Tab 1: 1. HOMEPAGE (`home.*`)
Controls the high-voltage landing page at [https://neostudio-five.vercel.app/](https://neostudio-five.vercel.app/):

![Public Homepage Hero](screenshots/14-public-homepage.png)

- **LINE 1, LINE 2, LINE 3**: The giant three-line display headline across the top of the screen:
  - `LINE 1` renders in bold black (`NEO`).
  - `LINE 2` renders inside the acid-green highlight box (`STUDIO`).
  - `LINE 3` renders in hollow outline typography (`COLLECTIVE`).
- **AVAILABILITY STICKER**: The angled badge in the upper right (for example, `AVAILABLE FOR PROJECTS`).
- **STUDIO META BADGE**: The small monospace line at the bottom left (for example, `• EST. 2026 // GLOBAL ASYNC`).
- **INTRO PARAGRAPH**: The introductory text explaining the studio directly beneath the hero ticker.
- **HIGHLIGHTED SPANS (COMMA SEPARATED)**: Words in your intro paragraph that receive neon highlight backgrounds (for example, `autonomous collective, reject the template`).
- Click **SAVE HERO COPY →**.

#### Tab 2: 2. MANIFESTO (`about.*`)
Controls the manifesto section on the public team page at [https://neostudio-five.vercel.app/team](https://neostudio-five.vercel.app/team):
- **MANIFESTO TITLE**: The section header.
- **PRINCIPLES & AXIOMS**: The numbered beliefs and rules of our collective.

#### Tab 3: 3. CONTACT (`contact.*`)
Controls the contact page at [https://neostudio-five.vercel.app/contact](https://neostudio-five.vercel.app/contact):
- **CONTACT PAGE HEADER**: The headline above the form.
- **INQUIRY INSTRUCTIONS & DIRECT EMAIL**: The guidance copy explaining our project minimums and direct email address.

#### Tab 4: 4. GLOBAL FOOTER (`footer.*`)
Controls the closing banner at the very bottom of every page on the public site:
- **FOOTER HOOK HEADLINE**: The large closing call to action.
- **FOOTER DESCRIPTION**: The supporting line before the copyright and social links.

> **Tip:** Every section includes a **RESET TO DEFAULT** button. If you experiment with new copy and want to return to the original studio text, click reset and confirm.

---

## 9. Admins Only

If you are an Administrator, you have access to the **TEAM & CODES** screen at [https://neostudio-five.vercel.app/panel/team](https://neostudio-five.vercel.app/panel/team).

![Admin Team Management Panel](screenshots/15-admin-team-panel.png)

### Issuing a New Code to a Teammate

When a new designer or collaborator joins NeoStudio:

1. Click the **+ ISSUE ACCESS CODE** button in the top right.
2. The **ISSUE NEW MEMBER CODE** window opens.

![Issue New Member Code Modal](screenshots/16-admin-new-member-modal.png)

3. Enter their **DISPLAY NAME / HANDLE** (for example, `Mateo Silva (Visual Design)`).
4. Select their role:
   - **MEMBER**: Standard access to vaults, notes, and project drafts.
   - **ADMINISTRATOR**: Full access, including issuing codes and managing team members.
5. Click **GENERATE CODE →**.

### The One-Time Reveal

As soon as you click generate, the **CONFIDENTIAL ACCESS CREDENTIAL** modal appears on your screen:

![One-Time Code Reveal Modal](screenshots/17-admin-code-reveal-modal.png)

1. The modal displays their full plaintext access code (`NEO-XXXXXX-XXXXXXXXXXXXXXXX`).
2. Click **COPY TO CLIPBOARD**.
3. Send this code to the teammate immediately through a secure channel (such as a 1Password invite or an end-to-end encrypted message).
4. Click **I HAVE SAVED THIS CODE SECURELY ✕**.

> **CRITICAL:** The code is shown **exactly once**. It is never stored in plaintext on any server or database. Once you close this modal, the code cannot be viewed again by anyone. If the teammate loses it, you must regenerate it.

### Regenerating a Code

If a teammate loses their code or pastes it into the wrong place:
1. Find their card on [https://neostudio-five.vercel.app/panel/team](https://neostudio-five.vercel.app/panel/team).
2. Click **REGENERATE CODE**.
3. Confirm the prompt. Their old code stops working immediately.
4. The one-time reveal modal opens with their fresh code. Copy it and send it to them.

### Deactivating a Member

If a contractor finishes their work or a member steps away:
1. Click **DEACTIVATE** on their card.
2. Their status turns to `DEACTIVATED`.
3. Their code stops working immediately. If they try to log in, they will see `That code isn't valid.`
4. To give them access again in the future, click **ACTIVATE**.

### Promoting and Demoting

- To make a member an administrator, click **PROMOTE** on their card.
- To change an administrator back to a standard member, click **DEMOTE**.

### Why the Last Admin Cannot Be Demoted

You will notice that if only one active administrator remains, their **DEMOTE** and **DEACTIVATE** buttons are blocked.

This is enforced by a database guard. The system prevents you from accidentally demoting or locking out the final admin, which would orphan the collective and prevent anyone from managing the site. To step down as an admin, you must first promote another active teammate to Administrator.

---

## 10. When Something Goes Wrong

Here are solutions to the most common issues, phrased as symptoms you might experience:

### "I typed my code and it says 'That code isn't valid.'"
- **Check for spaces:** Make sure you did not copy an accidental space before or after the code.
- **Inspect characters:** Click **[SHOW CODE]** on the login screen to verify that every letter matches your saved code.
- **Check if it was reissued:** Ask a team admin if your code was recently regenerated or deactivated.

### "The screen says 'Too many failed attempts. Try again in 15 minutes.'"
- Five incorrect codes were submitted from your network.
- You must wait for the countdown timer to finish.
- If you have an urgent deadline, switch your computer to a mobile phone hotspot to bypass the local Wi-Fi lockout.

### "I clicked a download link in a client vault and got an access error."
- The download link expired. For client privacy, download links only remain active for **60 seconds**.
- Refresh the vault page and click the file or image again to generate a new 60-second link.

### "I posted a note in the vault and noticed a typo, but there is no Edit button."
- The 15-minute edit window has expired.
- Post a new note with the correction, or click **DELETE** to turn the old note into a tombstone.

### "I uploaded an image to a portfolio project, but it will not let me save."
- The **ACCESSIBILITY ALT TEXT * REQUIRED** field is blank.
- Type a one-sentence description of the image content into the alt text box and submit again.

### "I published a project or updated homepage text, but I don't see it on the live site."
- Check the status badge on the project card. If it says `DRAFT`, click **PUBLISH**.
- If it is already published, your browser may be showing a cached page. Hold `Shift` and click the browser Refresh button (`Ctrl+Shift+R` or `Cmd+Shift+R`).

### "I cannot see the Team & Codes or Site Content tabs in my sidebar."
- You are logged in with a **Member** role. Those tabs are only accessible to **Administrators**.
- If your responsibilities require managing codes or public copy, ask an admin to click **PROMOTE** on your profile.

---

## 11. Built UI Differences from Original Spec

During the build and accessibility audit, several features were enhanced beyond the initial rough technical specifications. Here is what is on screen today:

1. **Inbound Briefs to Client Workspaces (`/panel/inquiries`)**:
   A dedicated panel route was built to review client briefs submitted through the public contact form. Admins can read the brief and convert it into a full client workspace with a single click (**CONVERT TO CLIENT WORKSPACE →**).
2. **Smart Login Input Formatter**:
   Rather than three separate inputs, the login gate features a single monospace input with an automatic Crockford Base32 formatter, hyphen insertion, and a **[SHOW CODE]** / **[HIDE CODE]** toggle.
3. **60-Second Vault Download Links**:
   Private client assets use 60-second signed URLs to eliminate the risk of leaked links while providing seamless downloads.
4. **Pinned Directives Drawer**:
   Pinned notes sit in an accessible, collapsible top drawer (`PINNED DIRECTIVES (X) ▲ HIDE`) rather than a static table.
5. **Live Case Study Markdown Preview**:
   The markdown editor includes an instant preview toggle (**PREVIEW LIVE 👁** / **EDIT MARKDOWN ✎**) so you can proofread your formatting before saving.
6. **Live Profile Card Mockup**:
   The profile editor features a side-by-side **// LIVE ROSTER CARD PREVIEW** that updates as you type, showing exactly how your card appears on the public team page.
7. **Neo-Brutalist Poster Hero Split**:
   The site content editor breaks the homepage hero headline into three distinct lines (`LINE 1`, `LINE 2`, `LINE 3`) to support the high-contrast acid-green sticker and outlined brutalist typography.
