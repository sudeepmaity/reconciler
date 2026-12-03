# Claude Code harness

Guidance (CLAUDE.md, rules, skills, agents) is advisory. Anything that must always happen lives in `.claude/settings.json` (permissions) or `.claude/hooks/` (enforced).

## Layout
| Path | Purpose |
|---|---|
| `CLAUDE.md` | Overview, architecture map, commands; imports rules |
| `.claude/rules/*.md` | Path-scoped conventions (`paths:` frontmatter) |
| `.claude/skills/<name>/SKILL.md` | Reusable tasks and workflows (`implement-feature`, `review-change`, `run-checks`, `log-to-excel`) |
| `.claude/agents/*.md` | Subagents: developer, code-reviewer, security-reviewer, architect, test-writer |
| `.claude/hooks/*.py` | guard (PreToolUse, fail closed), format_check (PostToolUse, fail open), stop_check (Stop, fail open) |
| `.claude/settings.json` | Shared permissions and hook wiring. Personal overrides: `.claude/settings.local.json` (gitignored) |
| `.claude/evals/` | Sample review tasks with expected outcomes |
| `tests/` | `npm test` (app) and `python3 -m unittest discover -s tests/hooks` (hooks) |

Workflows are skills that delegate to subagents (no `.claude/workflows/` is used). Hook decisions are logged to `.claude/hooks/hooks.log` (gitignored). No `.mcp.json`: the project needs no MCP server; add one only for a real need and pass secrets via env vars.

## How to add...
**A rule.** Create `.claude/rules/<topic>.md` with `paths:` globs, then add an `@.claude/rules/<topic>.md` line to CLAUDE.md.
```md
---
paths:
  - "src/**/*.ts"
---
# Logging
- Never log request headers.
```

**A skill.** `.claude/skills/<name>/SKILL.md`; the `description` says when to use it. Keep scripts beside it.
```md
---
name: my-skill
description: Does X. Use when the user asks for X.
---
Steps...
```

**A subagent.** `.claude/agents/<name>.md` with a narrow description, minimal `tools`, and a deliberate `model`. Reviewers stay read-only.
```md
---
name: docs-checker
description: Read-only check that README matches the commands in package.json.
tools: Read, Grep, Glob
model: sonnet
---
Compare and report mismatches. Never edit.
```

**A hook.** Write `.claude/hooks/<name>.py` (read JSON from stdin, use `common.log`; exit 2 + stderr to block/feedback), wire it in settings.json, and add allow and block cases to `tests/hooks/test_hooks.py`.
```json
"PreToolUse": [{ "matcher": "Bash", "hooks": [{ "type": "command", "command": "python3 \"$CLAUDE_PROJECT_DIR/.claude/hooks/<name>.py\"" }] }]
```
Safety hooks must fail closed (error => exit 2); convenience hooks fail open.

**A workflow.** A skill whose steps name subagents, with explicit failure handling (retry once, then stop and report). See `implement-feature/SKILL.md`.
