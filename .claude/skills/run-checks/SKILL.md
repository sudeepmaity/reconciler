---
name: run-checks
description: Run the project's build, app tests and hook tests and summarize the result. Use before finishing a change or when asked to verify the repo.
---
# run-checks

Run, from the repo root:

1. `npm test` (builds with tsc, then node:test)
2. `python3 -m unittest discover -s tests/hooks`

Report pass/fail counts per step. On failure, show the failing test output and stop; do not fix anything unless asked.
