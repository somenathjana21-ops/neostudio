# The kickoff prompt

Paste the fenced block below as your first message in Antigravity's Manager view, after finishing `START-HERE.md`.

---

```
You are building NEOSTUDIO, a freelance collective's portfolio site with a
private team panel. This repository contains the complete specification. Build
it autonomously, end to end.

Read these before doing anything else:

  AGENTS.md                    - points to everything
  .agents/rules/*.md           - all five. They are law.
  docs/06-BUILD-PLAN.md        - thirteen phases, in order
  docs/01-ART-DIRECTION.md     - how it must look. Read this twice.
  docs/05-FEATURES.md          - exact scope
  docs/04-AUTH-SPEC.md         - code-based auth, including its threat model

Run the build-phase workflow for each phase from 0 to 12, in order, without
stopping between them. Use PLANNING to write implementation_plan.md, EXECUTION
to build, VERIFICATION to prove it works. Delegate per the roster in
.agents/rules/00-core.md.

Any phase marked VQA must pass the visual-qa workflow before it closes: browser
screenshots at 1440, 768 and 375, scored against the eight look-test questions
in docs/01-ART-DIRECTION.md section 7. art-director reports, surface-smith fixes.
Never let the auditing agent fix its own findings.

Do not ask whether to continue between phases. Stop only for a stop condition in
.agents/rules/00-core.md.

Four things I care about most:

  - This site must look genuinely striking, not competent. The failure mode is
    blandness, not bugs. A centred hero at 64px with two buttons and three equal
    cards below is the exact thing I do not want, and section 1 of the art
    direction bans it outright. Big type, asymmetry, overlap, edge bleed, colour
    blocks butting together.
  - The service role key never reaches the browser. All Supabase access is
    server-side through src/lib/server/. There is no browser Supabase client.
  - Access codes are bearer credentials. Hash them, rate-limit them, reveal the
    plaintext exactly once, never log them.
  - Verify with artifacts. Screenshots in the walkthrough, honest look-test
    answers with reasons, and NOT VERIFIED for anything you could not actually
    run. Never PASS for a test you did not perform.

Start with Phase 0.
```

---

## Resuming a later session

```
Read AGENTS.md and docs/PROGRESS.md. Resume at the first phase not marked DONE,
using the build-phase workflow. Do not redo completed phases and do not ask
whether to continue.
```

## Mid-build prompts worth having

**When a page looks generic:**
```
Run visual-qa on <route>. Be harsh. Answer all eight look-test questions with a
reason tied to what is visible in the screenshot, not a verdict. Anything failing
question 1, 2 or 8 is a rebuild, not a tweak.
```

**When you want to steer the look:**
```
The <section> doesn't match docs/01-ART-DIRECTION.md section 3. <what's wrong>.
Rebuild it from the spec rather than adjusting what's there.
```

**When a tool error appears:**
```
Report the exact error text and stop. Do not theorise about the IDE, the tool
layer or how calls are routed.
```
