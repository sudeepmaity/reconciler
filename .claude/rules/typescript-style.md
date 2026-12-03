---
paths:
  - "src/**/*.ts"
---
# TypeScript style
- `strict` mode is on (tsconfig.json); no `any`, no `@ts-ignore`.
- CommonJS output; use `import` syntax, relative imports without extensions.
- Amounts are strings from the services; convert with `toCents` (src/index.ts), never compare floats.
- Config comes from `process.env` with a default (see `BASE_URL` in src/clients.ts).
- After editing, `npx tsc --noEmit` must pass (a hook also runs it).
