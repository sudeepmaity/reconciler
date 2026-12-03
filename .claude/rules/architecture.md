---
paths:
  - "src/**"
  - "scripts/**"
---
# Architecture
- Flow: `index.ts` loops fileIds sequentially; per fileId, REST and SOAP calls run in parallel (`Promise.all`) via `clients.ts`.
- Result: diff 0 cents = MATCH/PASS; 1 cent = MISMATCH ROUNDING/FAIL; else MISMATCH/FAIL; thrown error = ERROR/FAIL.
- `logger.ts` buffers one block per fileId and writes it on `flush()` so blocks stay contiguous in `log/run-<ts>.log`.
- The `== EXCEL DATA ==` block format is a contract with `scripts/log-to-excel.js`: change both together, plus the log-to-excel skill and the parse test.
