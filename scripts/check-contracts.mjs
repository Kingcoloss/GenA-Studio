/** Verify exported JSON Schema contract matches the runtime catalog. */
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { READ_ONLY_TOOL_CONTRACTS } from "../packages/application/src/tool-contracts.ts";
const stored = JSON.parse(readFileSync(new URL("../contracts/v1/tools.json", import.meta.url), "utf8"));
assert.deepEqual(stored, READ_ONLY_TOOL_CONTRACTS);
assert.equal(new Set(stored.tools.map(t => t.name)).size, 2);
for (const tool of stored.tools) {
  for (const schema of [tool.inputSchema, tool.outputSchema]) {
    assert.equal(schema.type, "object");
    assert.equal(schema.additionalProperties, false);
    assert.deepEqual([...schema.required].sort(), Object.keys(schema.properties).sort());
  }
  assert.equal(tool.annotations.readOnlyHint, true);
}
console.log("OK: versioned read-only tool schemas match the runtime catalog.");
