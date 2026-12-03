import { appendFileSync, mkdirSync } from "fs";
import { join } from "path";

const LOG_DIR = join(process.cwd(), "log");
mkdirSync(LOG_DIR, { recursive: true });

// One log file per program run, shared by all fileIds.
const RUN_ID = new Date().toISOString().replace(/[:.]/g, "-");
const LOG_FILE = join(LOG_DIR, `run-${RUN_ID}.log`);

export interface DataRow {
  fileId: string;
  restAmount?: string;
  soapAmount?: string;
  difference?: string;
  result: string; // MATCH | MISMATCH | MISMATCH ROUNDING | ERROR
  status: "PASS" | "FAIL"; // PASS only when result is MATCH
  error?: string;
}

export type RunLogger = (source: "REST" | "SOAP" | "RESULT", message: string, body?: string) => void;

function prettyXml(xml: string): string {
  let depth = 0;
  return xml
    .replace(/^<\?xml[^>]*\?>\s*/, "") // drop the XML declaration
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => {
      if (line.startsWith("</")) depth = Math.max(0, depth - 1);
      const out = "  ".repeat(depth) + line;
      const opensOnly = /^<[^/!?][^>]*[^/]>$/.test(line) || /^<[^/!?>]>$/.test(line);
      if (opensOnly) depth++;
      return out;
    })
    .join("\n");
}

/** Pretty-print a JSON or XML body; anything else is returned unchanged. */
export function prettyBody(body: string): string {
  const t = body.trim();
  if (t.startsWith("<")) return prettyXml(t);
  if (t.startsWith("{") || t.startsWith("[")) {
    try {
      return JSON.stringify(JSON.parse(t), null, 2);
    } catch {
      /* not valid JSON: fall through */
    }
  }
  return t;
}

const indent = (text: string, pad: string) => text.split("\n").map((l) => pad + l).join("\n");

/** Buffers one fileId iteration and writes it to the run log as a single block on flush(). */
export function createRunLogger(fileId: string): { log: RunLogger; data: (row: DataRow) => void; flush: () => void } {
  const entries: string[] = [];
  const log: RunLogger = (source, message, body) => {
    let entry = `${source.padEnd(6)} ${message}`;
    if (body) entry += "\n" + indent(prettyBody(body), "    ");
    entries.push(entry);
  };
  /** Adds the "== EXCEL DATA ==" section to this fileId's block. */
  const data = (row: DataRow) => {
    const fields = [
      ["fileId", row.fileId],
      ["restAmount", row.restAmount ?? ""],
      ["soapAmount", row.soapAmount ?? ""],
      ["result", row.result],
      ["status", row.status],
      ...(row.error ? [["error", row.error]] : []),
    ];
    entries.push(`== EXCEL DATA ==\n{\n${fields.map(([k, v]) => `  ${k}: ${v}`).join("\n")}\n}`);
  };
  const flush = () =>
    appendFileSync(LOG_FILE, `=== ${fileId} ${"=".repeat(60)}\n${entries.join("\n")}\n\n`);
  return { log, data, flush };
}
