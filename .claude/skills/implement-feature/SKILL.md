---
name: implement-feature
description: Run the implement -> review -> test -> security workflow for a feature or fix in this repo. Use when the user asks to implement, add or fix something in src/ or scripts/ end to end.
disable-model-invocation: true
---
# implement-feature

Task: $ARGUMENTS

Run these steps in order, delegating each to the named subagent (Agent tool):

1. `developer`: implement the task. Needs `npm run build` to pass.
2. `code-reviewer`: review the diff. If it reports findings, send them to `developer` once, then re-review.
3. `test-writer`: add/run tests (`npm test`, hook tests).
4. `security-reviewer`: review the final diff.

Failure handling: retry a failed step once with the failure output included. If it fails again, **stop** and report the step, the error and the current `git status`. Never continue past a failed step. Do not commit.

Finish with a short report: files changed, findings fixed or outstanding, test results.
