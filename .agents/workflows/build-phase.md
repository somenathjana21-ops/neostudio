# Workflow: Build a phase

Runs one phase from `@/docs/06-BUILD-PLAN.md` end to end. Repeat until all phases are done.

## 1. PLANNING

- Read `docs/PROGRESS.md`. Find the first phase not marked DONE.
- Read that phase entry in `@/docs/06-BUILD-PLAN.md` and every doc it references.
- Write `implementation_plan.md` listing the files you will create or change, the agent you will delegate each part to, and the phase's "Done when" list copied verbatim so you can check it later.
- Mark the phase IN PROGRESS in `docs/PROGRESS.md`.

Do not ask the user to approve the plan unless a stop condition applies. The build is autonomous by request.

## 2. EXECUTION

- Delegate to the agent named as that phase's lead. Subagents start with no memory of this conversation — every delegation names the exact files to read.
- Independent work fans out. Phase 9's public pages can run as parallel agents since they share only the design system. Dependent work does not.
- Keep the main thread as orchestrator: it holds the plan and the decisions.

## 3. VERIFICATION

- Delegate the gate to `gatekeeper`. Fix every failure at its cause. Repeat until GATE PASS.
- If this phase produced UI, run the `visual-qa` workflow. Fix every Rebuild and Major finding. Re-audit. Repeat until clean.
- Check the "Done when" list item by item, honestly. State which items you verified and how.
- Write `walkthrough.md`: what was built, screenshots at all three widths for each new route, the look-test answers written out, the gate result, and anything deferred.

## 4. COMMIT AND CONTINUE

```bash
git add -A && git commit -m "phase N: <short summary>"
```

Never `git push` — the user does that. Update `docs/PROGRESS.md`: mark DONE, record decisions taken with their reasons, move anything that came up but was not built into `Deferred`.

Then start the next phase without asking.
