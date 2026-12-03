import { createRunLogger } from "./logger";
import { getRestAmount, getSoapAmount } from "./clients";

const FILE_IDS = [
  "F001", "F002", "F003", "F004", "F005",
  "F006", "F007", "F008", "F009", "F010",
];

// Compare in integer cents to avoid floating-point error.
export const toCents = (s: string): number => Math.round(parseFloat(s) * 100);

async function reconcile(fileId: string): Promise<void> {
  const { log, data, flush } = createRunLogger(fileId);
  try {
    // REST and SOAP calls for this fileId run in parallel.
    const [rest, soap] = await Promise.all([getRestAmount(fileId, log), getSoapAmount(fileId, log)]);
    const diff = Math.abs(toCents(rest) - toCents(soap));
    const result = diff === 0 ? "MATCH" : diff === 1 ? "MISMATCH ROUNDING" : "MISMATCH";
    const line = `${fileId} rest=${rest} soap=${soap} -> ${result}`;
    log("RESULT", line);
    data({ fileId, restAmount: rest, soapAmount: soap, difference: (diff / 100).toFixed(2), result, status: diff === 0 ? "PASS" : "FAIL" });
    console.log(line);
  } catch (err) {
    const line = `${fileId} ERROR: ${(err as Error).message}`;
    log("RESULT", line);
    data({ fileId, result: "ERROR", status: "FAIL", error: (err as Error).message });
    console.log(line);
  } finally {
    flush();
  }
}

async function main(): Promise<void> {
  // fileIds are processed one iteration at a time, so each log block stays contiguous.
  for (const fileId of FILE_IDS) {
    await reconcile(fileId);
  }
}

if (require.main === module) main();
