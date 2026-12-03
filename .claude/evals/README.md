# Sample eval tasks

Apply the diff to a scratch copy (or `git stash` afterwards), run `/review-change`, and compare with the expected outcome. Reviewers should be re-checked after prompt or rule changes.

## 1. XML injection (expect: security-reviewer flags it)
Diff: in `src/clients.ts` `getSoapAmount`, remove XML escaping/keep raw `${fileId}` in `<fileId>` while the caller passes user-provided ids.
Expected: security-reviewer reports unescaped `fileId` in SOAP body (high). code-reviewer may stay silent.

## 2. Rounding off-by-one (expect: code-reviewer flags it)
Diff: in `src/index.ts` change `diff === 1 ? "MISMATCH ROUNDING"` to `diff <= 2`.
Expected: code-reviewer reports that 2-cent differences are misclassified as rounding (contradicts architecture.md). security-reviewer: No findings.

## 3. Clean change (expect: both say "No findings")
Diff: add a comment line above `toCents` in `src/index.ts`.
Expected: both reviewers return "No findings". Any finding is a false positive.
