# Harness walkthrough: a $0.01 difference flagged as MISMATCH

A practical example of using the Claude Code harness (see `docs/claude-harness.md` for the layout) to find and fix a classification bug.

## Scenario

A $0.01 difference between REST and SOAP must be classified as `MISMATCH ROUNDING`. Any larger difference is `MISMATCH` (rule in `.claude/rules/architecture.md`). After a change, F010 (REST `199.99`, SOAP `200.00`) shows up as `MISMATCH` instead.

> **Note:** the code on this branch is correct. `src/index.ts` compares integer cents via `toCents`, so F010 is `MISMATCH ROUNDING`. This document walks through how you would handle the regression if someone reintroduced it, for example by comparing dollar floats:
>
> ```ts
> // Buggy version: 200.00 - 199.99 = 0.010000000000019327, never === 0.01
> const diff = Math.abs(parseFloat(rest) - parseFloat(soap));
> const result = diff === 0 ? "MATCH" : diff === 0.01 ? "MISMATCH ROUNDING" : "MISMATCH";
> ```

## What the harness gives you here

| Need | Harness piece |
|---|---|
| Know the intended behavior | `.claude/rules/architecture.md` (loads when touching `src/**`) |
| Spot the bug in a diff | `/review-change` -> `code-reviewer` agent (read-only) |
| Fix it with a small diff | `developer` agent, or the whole flow via `/implement-feature` |
| Lock it in | `test-writer` agent, `tests/reconciler.test.js`, `npm test` |
| Catch breakage automatically | PostToolUse hook runs `tsc --noEmit` on `.ts` edits; Stop hook runs `npm test` |
| Prevent collateral damage | `guard.py` blocks edits to `dist/`, `log/`, `package-lock.json` |

Subagents load at session start, so restart Claude Code after adding or changing files in `.claude/agents/`.

## Step 1: Confirm the symptom

Run the reconciler (needs the mock server on `:8080`) and inspect the result, or just check the log:

```
npm start        # asks for permission: it is in the "ask" list
grep -A1 "F010" log/run-*.log
```

Expected: `F010 rest=199.99 soap=200.00 -> MISMATCH ROUNDING`. In the regression you see `-> MISMATCH`.

## Step 2: Review the change (read-only)

If the buggy change is uncommitted:

```
/review-change
```

This runs `code-reviewer` and `security-reviewer` in parallel and merges the findings. A good result from `code-reviewer` names `src/index.ts`, the float subtraction compared with `=== 0.01`, a concrete input (`199.99` vs `200.00`) and the rule it breaks. `security-reviewer` should report "No findings". Neither agent edits files.

This is the same situation as eval 2 in `.claude/evals/README.md`; use it to check the reviewer still catches this kind of bug.

## Step 3: Fix it with the workflow

```
/implement-feature Fix classification so a 1-cent difference is MISMATCH ROUNDING: compare integer cents using toCents, not float dollars
```

The skill delegates, in order:

1. `developer`: restores the cents comparison, e.g.
   ```ts
   const diff = Math.abs(toCents(rest) - toCents(soap));
   const result = diff === 0 ? "MATCH" : diff === 1 ? "MISMATCH ROUNDING" : "MISMATCH";
   ```
   After each `.ts` edit the PostToolUse hook runs `tsc --noEmit` and feeds type errors back.
2. `code-reviewer`: reviews the diff; findings go back to `developer` once.
3. `test-writer`: adds a regression test (below) and runs `npm test` plus the hook tests.
4. `security-reviewer`: final read-only check.

If a step fails twice the workflow stops and reports the step, the error and `git status`. It never commits; you decide that.

## Step 4: The regression test

`toCents` is already exported and tested. Classification still lives inside `reconcile`, so a stronger test needs the rule extracted into a pure function (a small refactor you can request in the same `/implement-feature` call, ideally after an `architect` review of where it should live). A test then looks like:

```js
test("1-cent difference is MISMATCH ROUNDING, 2 cents is MISMATCH", () => {
  assert.strictEqual(classify("199.99", "200.00"), "MISMATCH ROUNDING");
  assert.strictEqual(classify("199.98", "200.00"), "MISMATCH");
  assert.strictEqual(classify("200.00", "200.00"), "MATCH");
});
```

Without the refactor, the existing `toCents` test (`toCents("0.29") === 29`) still guards the float-rounding part of the problem.

## Step 5: Verify

```
npm test                                        # app tests (builds first)
python3 -m unittest discover -s tests/hooks     # hook tests
```

or run `/run-checks`. Hook decisions (allow/block, tsc results) are in `.claude/hooks/hooks.log`.

## Step 6: If the log-to-Excel output is affected

Classification does not change the log format, so `npm run excel` needs no change. If you ever alter the `== EXCEL DATA ==` fields, update `scripts/log-to-excel.js`, its parse test, and the `log-to-excel` skill together (see `architecture.md`).

## Variations

- **Different tolerance** (say 2 cents counts as rounding): edit the rule in `.claude/rules/architecture.md` first, then run `/implement-feature`. The rule is the single source the reviewers check against.
- **Only review, no changes:** `/review-change`.
- **Design question first:** ask the `architect` agent where the classifier should live before implementing.
- **Blocked action:** if an agent tries to edit `dist/` or `log/` the guard hook blocks it with a message. Rebuild with `npm run build` instead.
