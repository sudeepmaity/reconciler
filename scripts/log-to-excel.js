// Reads a reconciler run log and writes an .xlsx next to it from its "== EXCEL DATA ==" blocks.
// Usage: node scripts/log-to-excel.js [path/to/run-*.log]   (defaults to the newest log in ./log)
const fs = require("fs");
const path = require("path");
const ExcelJS = require("exceljs");

const LOG_DIR = path.join(process.cwd(), "log");

function resolveLog(arg) {
  if (arg) return path.resolve(arg);
  const logs = fs.existsSync(LOG_DIR)
    ? fs.readdirSync(LOG_DIR).filter((f) => /^run-.*\.log$/.test(f)).sort()
    : [];
  if (!logs.length) throw new Error(`No run-*.log files found in ${LOG_DIR}. Run "npm start" first.`);
  return path.join(LOG_DIR, logs[logs.length - 1]);
}

function parseBlocks(text) {
  const rows = [];
  const re = /== EXCEL DATA ==\s*\{\s*\n([\s\S]*?)\n\}/g;
  let m;
  while ((m = re.exec(text))) {
    const row = {};
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) row[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    rows.push(row);
  }
  return rows;
}

async function main() {
  const logFile = resolveLog(process.argv[2]);
  const rows = parseBlocks(fs.readFileSync(logFile, "utf8"));
  if (!rows.length) throw new Error(`No "== EXCEL DATA ==" blocks found in ${logFile}`);

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Reconciliation");
  const hasError = rows.some((r) => r.error);
  ws.columns = [
    { header: "File ID", key: "fileId", width: 12 },
    { header: "REST Amount", key: "restAmount", width: 14, style: { numFmt: "#,##0.00" } },
    { header: "SOAP Amount", key: "soapAmount", width: 14, style: { numFmt: "#,##0.00" } },
    { header: "Result", key: "result", width: 22 },
    { header: "Status", key: "status", width: 10 },
    ...(hasError ? [{ header: "Error", key: "error", width: 40 }] : []),
  ];
  const num = (v) => (v === undefined || v === "" ? null : Number(v));
  for (const r of rows) {
    const row = ws.addRow({ ...r, restAmount: num(r.restAmount), soapAmount: num(r.soapAmount) });
    const color = r.status === "PASS" ? "FFC6EFCE" : r.result === "MISMATCH ROUNDING" ? "FFFFEB9C" : "FFFFC7CE";
    for (const key of ["result", "status"]) {
      row.getCell(key).fill = { type: "pattern", pattern: "solid", fgColor: { argb: color } };
    }
  }
  ws.getRow(1).font = { bold: true };
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.autoFilter = { from: "A1", to: { row: 1, column: ws.columns.length } };

  const out = logFile.replace(/\.log$/, ".xlsx");
  await wb.xlsx.writeFile(out);
  console.log(`Wrote ${out} (${rows.length} rows)`);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}

module.exports = { parseBlocks };
