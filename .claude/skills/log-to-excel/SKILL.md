---
name: log-to-excel
description: Read a reconciler run log (log/run-*.log) and create an Excel (.xlsx) sheet from its "== EXCEL DATA ==" blocks. Use when the user asks to create, export or generate an Excel sheet/spreadsheet from the reconciliation log.
---

# log-to-excel

Turns the reconciler's run log into an Excel sheet with one row per fileId.

## Steps

1. From the project root (`reconciler/`), run the converter. With no argument it uses the newest `log/run-*.log`:

   ```
   npm run excel
   ```

   To use a specific log, pass its path: `npm run excel -- log/run-<timestamp>.log`

2. If it reports no logs, run the reconciler first (`npm start`, with the mock server up) and retry.
3. Tell the user the path of the `.xlsx` it printed (written next to the log, same base name) and a one-line summary of the results (e.g. 7 PASS, 3 FAIL).

## Input format

Each fileId block in the log contains:

```
== EXCEL DATA ==
{
  fileId: F010
  restAmount: 199.99
  soapAmount: 200.00
  result: MISMATCH ROUNDING
  status: FAIL
}
```

## Output

Sheet "Reconciliation": File ID, REST Amount, SOAP Amount, Result, Status (plus Error if any row has one). Amounts are numeric; Result/Status cells are green for PASS, yellow for MISMATCH ROUNDING, red otherwise. Header is bold, frozen, and filterable.
