# NeoStudio Administrator Checklist

A one-page operational runbook for whoever runs the collective. Keep this reference handy for member lifecycle, incident response, security auditing, and disaster recovery.

All production links point to the live deployment at [https://neostudio-five.vercel.app](https://neostudio-five.vercel.app).

---

## 1. Adding a New Team Member

Follow these steps whenever onboarding a new designer, strategist, or developer:

1. Log in to the panel and navigate to **Team & Codes**:  
   [https://neostudio-five.vercel.app/panel/team](https://neostudio-five.vercel.app/panel/team)
2. Click the **+ ISSUE ACCESS CODE** button in the top right header.
3. In the **ISSUE NEW MEMBER CODE** modal:
   - Enter their **DISPLAY NAME / HANDLE** (for example, `Elena Vance (Brand Direction)`).
   - Select their role:
     - **MEMBER**: Everyday creative work (client vaults, notes, case studies).
     - **ADMINISTRATOR**: Full permissions (issuing codes, editing site copy, deactivations).
4. Click **GENERATE CODE →**.
5. The **CONFIDENTIAL ACCESS CREDENTIAL** modal appears with their code (e.g. `NEO-XXXXXX-XXXXXXXXXXXXXXXX`).
6. Click **COPY TO CLIPBOARD**.
7. Transmit this code immediately to the teammate via a private, encrypted channel (e.g., 1Password, Signal, or Bitwarden).
8. Remind them of the two rules:
   - *Never paste this code into WhatsApp, Slack channels, or shared chats.*
   - *There is no password reset email. Save it in a password manager now.*
9. Click **I HAVE SAVED THIS CODE SECURELY ✕**. The plaintext code is now permanently erased from memory.

---

## 2. Removing Someone Who Has Left

When an employee, contractor, or collaborator finishes their engagement:

1. Open **Team & Codes**:  
   [https://neostudio-five.vercel.app/panel/team](https://neostudio-five.vercel.app/panel/team)
2. Locate the departing teammate’s card.
3. Click **DEACTIVATE**.
   - Their status changes immediately to `DEACTIVATED`.
   - Their session is invalidated and their code is blocked from future logins.
   - If they try to log in, they receive the generic error: `That code isn't valid.`
4. Click **EDIT DOSSIER** on their card:
   - Switch the **PUBLIC ROSTER VISIBILITY** toggle to **OFF**.
   - Click **UPDATE PROFILE DOSSIER →**.
   - They will no longer appear on the public [https://neostudio-five.vercel.app/team](https://neostudio-five.vercel.app/team) page.

> **Important:** Never attempt to delete member database records manually. Deactivating them preserves the author attribution and audit logs across all previous client vaults and messages.

---

## 3. What to Do the Day a Code Leaks

If a teammate accidentally posts their access code in a public channel, on a shared screen, or loses an unlocked laptop:

1. **Act immediately.** Do not wait until the end of the day.
2. Open **Team & Codes**:  
   [https://neostudio-five.vercel.app/panel/team](https://neostudio-five.vercel.app/panel/team)
3. Locate the compromised member's card:
   - If the teammate is reachable right now: Click **REGENERATE CODE**. Confirm the dialog. The previous code is instantly destroyed in the database. A new code is generated and displayed once in the reveal modal. Copy it and send it to the teammate via a secure channel.
   - If the teammate is currently unreachable: Click **DEACTIVATE** immediately to shut down all access until they can speak with you directly.
4. Review recent team actions in the audit log (see Section 4 below) to verify whether any unauthorised changes occurred during the leak window.

---

## 4. Where to Look in the Audit Log to See Who Did What

To inspect every operational action taken across the collective:

1. Open the **Panel Dashboard**:  
   [https://neostudio-five.vercel.app/panel](https://neostudio-five.vercel.app/panel)
2. Scroll down to the **Recent Collective Activity** section (tagged with **AUDIT LOG** in the header).

![Recent Collective Activity Audit Log](screenshots/18-panel-audit-log.png)

### Reading Audit Entries

Every entry shows:
- **Action Badge**: The exact system event (for example, `CLIENT.CREATE`, `PROJECT.PUBLISH`, `GENERATE_MEMBER_CODE`, `ADMIN_CODE_REISSUED`, `AUTH`).
- **Human Description**: A plain English sentence naming the exact member and target entity (for example, `Founding Admin executed generate_member_code` or `Aria Vance published project "Orbital Archive"`).
- **Timestamp**: The exact time and calendar date the action took place.

If you suspect an account is compromised, check this log for unrecognised client deletions, newly generated codes, or unexpected copy modifications.

---

## 5. Emergency Recovery: If Every Admin Code Is Lost

If every team admin has lost their access code, or all admin accounts were accidentally deactivated, follow this disaster recovery procedure.

Because codes are bcrypt-hashed and never stored in plaintext, you cannot look up an existing admin code in the database. However, the system includes a dedicated backend reissuance utility that uses the server-level Supabase service role key to safely mint a new founding admin code without wiping any team projects, media, or client data.

### Step-by-Step Recovery Procedure:

1. Open a command terminal with access to the project repository and your `.env.local` credentials (or your Vercel project environment variables).
2. Run the admin reissuance script:
   ```bash
   npm run reissue-admin
   ```
   *(Or run directly with Node: `node scripts/reissue-admin-code.mjs`)*

3. The script executes the following safeguards:
   - Connects directly to Supabase via the backend service role key.
   - Locates the founding admin account in the `members` table.
   - Generates a fresh Crockford Base32 code (e.g. `NEO-11WVXD-CZPS9WH8XTKKGHQX`).
   - Securely hashes the secret with bcrypt (cost 12) and updates the database.
   - Automatically re-activates the account if it was deactivated (`is_active = true`).
   - Records an `admin_code_reissued` entry in the `audit_log` table for accountability.
   - Prints the new access code to your terminal screen **once**.

4. Copy the new code printed in the terminal output.
5. Go to the production login page:  
   [https://neostudio-five.vercel.app/login](https://neostudio-five.vercel.app/login)
6. Paste the code and click **AUTHENTICATE**.
7. Once inside [https://neostudio-five.vercel.app/panel/team](https://neostudio-five.vercel.app/panel/team), you can immediately regenerate codes or restore access for any other teammates.
