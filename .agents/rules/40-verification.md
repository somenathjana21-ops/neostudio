# Verification Rules

Antigravity verifies with artifacts, not claims. A phase that says "done" without evidence is not done.

## The gate

```bash
npm run verify     # typecheck && lint && build
```

Plus these invariant checks, which catch the mistakes that typecheck cannot:

```bash
grep -rn "#[0-9a-fA-F]\{6\}" src --include=*.tsx    # raw colour outside tokens
grep -rn "SERVICE_ROLE" src                          # must hit only src/lib/server/
grep -rn "NEXT_PUBLIC" src                           # no secret-shaped public vars
grep -rn ": any" src                                 # no any in app code
```

Plus: every file in `src/lib/server/` starts with `import "server-only";`, and every `"use server"` file contains a `requireMember` or `requireAdmin` call before data access.

Delegate this to `gatekeeper`. It reports only failures — that is the point of running it in a separate agent rather than dumping a full build log into the main context.

## Visual QA

Any phase that produces UI runs the `visual-qa` workflow before it can be marked done. Using the browser subagent:

1. Start the dev server.
2. Visit each route built in this phase.
3. Screenshot at 1440, 768 and 375.
4. Answer the eight look-test questions from `@/docs/01-ART-DIRECTION.md` §7 for each screenshot.
5. Check the console for errors and hydration warnings.
6. Tab through the page and confirm focus is visible at every stop.

Six of eight look-test answers must be yes, and questions 1, 2 and 8 must always be yes. A "no" on any of those three is a rebuild, not a tweak.

## Artifacts

Every phase ends with a `walkthrough.md` containing:

- What was built, in one paragraph
- Screenshots at all three widths for each new route
- The look-test answers, written out, so a human can check your judgement against the image
- The gate result
- Anything deferred, and why

Screenshots are the deliverable. A walkthrough describing a page without showing it is not verification.

## Honesty

Record what exists, not what was intended. A progress file that overstates completion is worse than none, because the next session trusts it. If a phase shipped with something deferred, say so in `docs/PROGRESS.md` and in the walkthrough.

If you cannot verify something — because a service is unreachable, a credential is missing, or a check needs a human eye — write `NOT VERIFIED` and the reason. Never write `PASS` for a test you did not actually run.
