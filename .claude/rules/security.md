---
paths:
  - "src/**"
  - ".claude/hooks/**"
---
# Security
- `fileId` is interpolated into the SOAP XML body in src/clients.ts: XML-escape it (`& < > " '`) and keep `encodeURIComponent` for the REST URL.
- Never hardcode secrets or tokens; read them from `process.env`. Never log credentials or Authorization headers in `log/`.
- Safety hooks fail closed; convenience hooks fail open. Don't weaken `guard.py` without a matching test.
- Treat service response bodies as untrusted: validate before use (e.g. the amount regex in `getSoapAmount`).
