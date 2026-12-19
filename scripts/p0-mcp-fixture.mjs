// Deliberately limited legacy MCP 2025-11-25 development fixture; not a production server.
// Run only from a trusted local launcher: a generated synthetic fixture path or --host-fixture.
import { createStudioServices } from "../packages/application/src/index.ts";
import { createReadOnlyToolDispatcher, READ_ONLY_TOOL_CONTRACTS } from "../packages/application/src/tool-contracts.ts";
import { FixtureCapabilityRegistry } from "../packages/infrastructure/src/index.ts";
import { makeFixture, openFixture, ROUTES } from "./p0-fixture-data.mjs";

const VERSION = "2025-11-25";
const MAX_LINE = 16 * 1024;
const MAX_MESSAGES = 64;
const [plugin, dir, ...extra] = process.argv.slice(2);
const object = x => x !== null && typeof x === "object" && !Array.isArray(x);
const exact = (x, keys) => object(x) && Object.keys(x).length === keys.length && keys.every(k => Object.hasOwn(x, k));
const safeId = x => (typeof x === "string" && x.length <= 128) || Number.isSafeInteger(x);
const emit = msg => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...msg }) + "\n");
const error = (id, code, message) => emit({ id, error: { code, message } });
const ok = (id, result) => emit({ id, result });
let fixture, owned;
let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  let failed = false;
  try { fixture?.close(); } catch { failed = true; }
  try { owned?.cleanup(); } catch { failed = true; }
  if (failed) {
    process.stderr.write("P0 fixture cleanup failed.\n");
    process.exitCode = 1;
  }
}
try {
  if (extra.length || !Object.hasOwn(ROUTES, plugin)) throw new Error("Unknown fixture plugin.");
  if (dir === "--host-fixture") {
    if (Bun.version !== "1.5.0") throw new Error("Wrong runtime.");
    // Each host-owned process seeds its own private synthetic fixture; no paths from tool calls.
    owned = makeFixture();
    if (owned.mode !== "wal") throw new Error("Unexpected journal mode.");
  }
  fixture = openFixture(owned?.dir ?? dir);
} catch {
  cleanup();
  process.stderr.write("P0 fixture startup rejected.\n");
  process.exit(1);
}
// Normal shutdown and common catchable host termination; SIGKILL or OS crash may
// leave synthetic temp data. Do not delete anything outside the owned directory.
if (owned) for (const [signal, code] of [["SIGTERM", 143], ["SIGINT", 130], ["SIGHUP", 129]]) {
  process.once(signal, () => { cleanup(); process.exit(process.exitCode || code); });
}
const dispatcher = createReadOnlyToolDispatcher(createStudioServices(
  fixture.repository, new FixtureCapabilityRegistry(Object.values(ROUTES))
), plugin);
let state = "new";
let count = 0;

async function message(line) {
  let req;
  try { req = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(line)); }
  catch { error(null, -32700, "Parse error."); return; }
  if (!object(req) || req.jsonrpc !== "2.0" || typeof req.method !== "string" ||
      Object.keys(req).some(k => !["jsonrpc", "id", "method", "params"].includes(k)) ||
      (Object.hasOwn(req, "id") && !safeId(req.id))) {
    error(object(req) && safeId(req.id) ? req.id : null, -32600, "Invalid request."); return;
  }
  const { id, method, params } = req;
  if (!Object.hasOwn(req, "id")) {
    if (method === "notifications/initialized" && state === "initializing" &&
        (params === undefined || exact(params, []))) state = "ready";
    return;
  }
  if (method === "initialize") {
    if (state !== "new" || !exact(params, ["protocolVersion", "capabilities", "clientInfo"]) ||
        params.protocolVersion !== VERSION || !object(params.capabilities) ||
        !object(params.clientInfo) || typeof params.clientInfo.name !== "string" ||
        typeof params.clientInfo.version !== "string") {
      error(id, -32602, "Unsupported fixture initialization."); return;
    }
    state = "initializing";
    ok(id, { protocolVersion: VERSION, capabilities: { tools: {} },
      serverInfo: { name: "gena-p0-" + plugin, version: "0.1.0" } }); return;
  }
  if (state !== "ready") { error(id, -32600, "Fixture not initialized."); return; }
  if (method === "ping" || method === "tools/list") {
    if (params !== undefined && !exact(params, [])) { error(id, -32602, "Invalid params."); return; }
    ok(id, method === "ping" ? {} : { tools: READ_ONLY_TOOL_CONTRACTS.tools }); return;
  }
  if (method !== "tools/call") { error(id, -32601, "Method unavailable."); return; }
  if (!exact(params, ["name", "arguments"]) || typeof params.name !== "string" || !object(params.arguments)) {
    error(id, -32602, "Invalid params."); return;
  }
  try {
    const result = await dispatcher.call(params.name, params.arguments);
    ok(id, { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result, isError: false });
  } catch {
    ok(id, { content: [{ type: "text", text: "Fixture request denied." }], isError: true });
  }
}

try {
  let pending = Buffer.alloc(0);
  let stopped = false;
  for await (const raw of process.stdin) {
    const chunk = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
    let start = 0;
    for (let i = 0; i < chunk.length; i++) {
      if (chunk[i] !== 10) continue;
      if (pending.length + i - start > MAX_LINE || ++count > MAX_MESSAGES) { stopped = true; break; }
      const line = Buffer.concat([pending, chunk.subarray(start, i)]);
      pending = Buffer.alloc(0);
      start = i + 1;
      await message(line);
    }
    if (stopped || pending.length + chunk.length - start > MAX_LINE) {
      error(null, -32600, "Fixture input limit exceeded."); process.exitCode = 1; break;
    }
    pending = Buffer.concat([pending, chunk.subarray(start)]);
  }
  if (pending.length && !process.exitCode) { error(null, -32700, "Incomplete frame."); process.exitCode = 1; }
} finally { cleanup(); }
