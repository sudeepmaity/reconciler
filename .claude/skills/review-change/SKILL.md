---
name: review-change
description: Read-only review of the current uncommitted diff by the code-reviewer and security-reviewer subagents in parallel. Use when asked to review changes before commit.
---
# review-change

1. Run `git diff` (and `git status`) to confirm there are changes. If none, say so and stop.
2. Launch `code-reviewer` and `security-reviewer` in parallel in one message.
3. Merge their results into one list ordered by severity, each with file:line. Make no edits.

Failure handling: if a reviewer errors, retry it once; if it still fails, report its half as "not completed" rather than guessing.
