# START HERE — Antigravity

Six steps, about 20 minutes, most of it waiting on Supabase.

---

## 1. Put these files in an empty repo

```powershell
mkdir neostudio; cd neostudio
git init
# copy every file from this kit in, keeping the folder structure
git add -A; git commit -m "spec: project kit"
```

You should have:

```
neostudio/
├── AGENTS.md                  ← Antigravity reads this as a Rule
├── START-HERE.md
├── PROMPT.md                  ← the kickoff prompt
├── .env.example
├── .gitignore
├── .agents/
│   ├── rules/                 5 files, each under the 12,000-char cap
│   ├── workflows/             build-phase, visual-qa, ship-check
│   ├── agents/                5 custom agents
│   └── skills/                a11y-audit/, frontend-design/ (SKILL.md each)
├── docs/                      9 specs
├── supabase/migrations/       2 SQL files
└── scripts/preflight.mjs
```

**Delete any leftover kit folder** if you unzipped one inside the repo. A second copy of the specs means the agent eventually edits the wrong one.

## 2. Supabase

Create a project. In **SQL Editor**, run in order:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_storage.sql`

Check **Table Editor** shows `members`, `clients`, `client_messages`, `projects`, and **Storage** shows both buckets with `client-vault` marked private.

From **Settings → API**, copy the Project URL and the **service_role** key — not the anon key. They sit next to each other and only one is revealed by default. Preflight will catch the mistake, but catching it now is faster.

## 3. Environment

```powershell
Copy-Item .env.example .env.local
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Run that `node` line three separate times — one value each for `SESSION_SECRET`, `IP_HASH_PEPPER` and `BOOTSTRAP_SECRET`. Don't reuse one value across all three.

No quotes around values, no spaces either side of `=`. Base64 padding (`=` or `==`) at the end is normal.

Then verify:

```powershell
node scripts/preflight.mjs
```

It checks all six variables, all eleven tables, both buckets, and whether you grabbed the anon key by mistake. It prints no secret values, deliberately — which is also how the agent verifies the environment without ever reading `.env.local`.

Fix anything it reports before continuing.

## 4. Open Antigravity

Open the **repository root** as the workspace. Rules resolve from the workspace root — open a parent folder and none of `.agents/` loads.

Confirm it picked things up before starting real work:

- Ask: *"Which rules files are loaded, and which custom agents are available?"*
- You want five rules files and five agents (`schema-keeper`, `auth-warden`, `surface-smith`, `art-director`, `gatekeeper`).

If they're missing, the workspace root is wrong or the folder is `.agent/` instead of `.agents/`. Both names work, but pick one.

## 5. Settings

Two settings matter, in **Agent Settings**:

- **Terminal Command Auto Execution** → *Always Proceed*. This is what makes the build autonomous. It's the right call in a fresh repo with no production credentials; the denylist still catches destructive commands.
- **Agent Non-Workspace File Access** → leave **off**. Everything this build needs is inside the repo, and off means a misfired command can't reach past it.

Install the **Chrome extension** when prompted. Without it there's no browser control, and without browser control there's no visual QA — which is most of what makes this kit worth using here.

## 6. Kick off

Open `PROMPT.md`, copy the fenced block, paste it as your first message in Manager view.

---

## What to expect

**It won't finish in one run.** Thirteen phases is more than any single context window. That's what `docs/PROGRESS.md` and the `build-phase` workflow are for — a new session reads the progress file and picks up at the next phase. Expect several sessions.

**Check in at phase boundaries**, not continuously. The ones that matter:

- **After Phase 2** — open `/styleguide`. This is the whole design system on one page. If it looks wrong here, every page after it will be wrong, and fixing it now costs an hour instead of a day.
- **After Phase 4** — bootstrap should hand you a working admin code.
- **After Phase 9** — the public site. Look at the screenshots in the walkthrough artifact yourself. Don't take the agent's look-test answers on trust; that comparison is exactly what the artifact is for.

**Expect Phase 9 to need two or three visual QA passes.** The first pass will not clear the look test. That's designed in, not a failure.

**When you disagree, cite the spec.** "The hero doesn't match `01-ART-DIRECTION.md` §3 — line 3 should overflow the right edge and nothing is overlapping" works far better than "make the hero better". You can also comment directly on an artifact and the agent will pick it up without stopping.

## After the build

```powershell
node scripts/bootstrap.mjs
```

Prints your admin code once. Save it to a password manager immediately — it cannot be recovered. If you lose it before creating a second admin, delete the `teams` row in Supabase to reopen the bootstrap endpoint.

Deploy per `docs/08-DEPLOY.md`.
