const test = require("node:test");
const assert = require("node:assert");
const { toCents } = require("../dist/index");
const { prettyBody } = require("../dist/logger");
const { parseBlocks } = require("../scripts/log-to-excel");

test("toCents rounds to integer cents", () => {
  assert.strictEqual(toCents("199.99"), 19999);
  assert.strictEqual(toCents("200.00"), 20000);
  assert.strictEqual(toCents("0.29"), 29); // 0.29*100 = 28.999... in floating point
});

test("prettyBody pretty-prints JSON and XML, passes other text through", () => {
  assert.strictEqual(prettyBody('{"a":1}'), '{\n  "a": 1\n}');
  assert.ok(prettyBody("<a><b>1</b></a>").includes("\n"));
  assert.strictEqual(prettyBody("plain"), "plain");
});

test("parseBlocks reads EXCEL DATA blocks", () => {
  const log = "=== F001 ===\n== EXCEL DATA ==\n{\n  fileId: F001\n  result: MATCH\n  status: PASS\n}\n";
  assert.deepStrictEqual(parseBlocks(log), [{ fileId: "F001", result: "MATCH", status: "PASS" }]);
});
