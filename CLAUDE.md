# reconciler

TypeScript/Node CLI that, for each fileId (F001-F010), fetches an amount over REST and SOAP in parallel, compares them in integer cents, and writes a run log (`log/run-<ts>.log`). A script/skill converts the log to Excel.

## Architecture
- `src/index.ts`: reconcile loop and result classification (`toCents`, `reconcile`)
- `src/clients.ts`: `getRestAmount`, `getSoapAmount` (base URL from `BASE_URL`, default `http://localhost:8080`)
- `src/logger.ts`: per-fileId buffered run logger, `prettyBody`
- `scripts/log-to-excel.js`: log -> `.xlsx` (skill: `log-to-excel`)
- `tests/`: `reconciler.test.js` (node:test), `hooks/test_hooks.py`
- `.claude/`: harness (see `docs/claude-harness.md`)

## Commands
- Build: `npm run build` (typecheck only: `npx tsc --noEmit`)
- Test: `npm test` (app) and `python3 -m unittest discover -s tests/hooks` (hooks)
- Run: `npm start` (needs the mock server on :8080, not in this repo)
- Excel: `npm run excel [-- log/run-<ts>.log]`
- No linter/formatter is configured.

## Conventions (loaded by path)
@.claude/rules/typescript-style.md
@.claude/rules/architecture.md
@.claude/rules/security.md
@.claude/rules/testing.md

## Workflows
- `/implement-feature <task>`: developer -> code-reviewer -> test-writer -> security-reviewer
- `/review-change`: parallel code + security review of the current diff (read-only)
- `/run-checks`: build, tests, hook tests

## Enforced by hooks/permissions (not prose)
Blocked: `rm -rf`, force-push, `git reset --hard`, reading `.env`/credentials, editing `package-lock.json`, `.git/`, `dist/`, `log/`. Hook decisions are logged to `.claude/hooks/hooks.log`.
