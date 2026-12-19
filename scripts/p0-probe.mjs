// No real data, browser, login, provider network, or media editing.
// Exit nonzero on failed core fixture / requested synthetic media checks.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { mkdtempSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { makeFixture, openFixture, PROFILE, ROUTES } from "./p0-fixture-data.mjs";

const server = fileURLToPath(new URL("./p0-mcp-fixture.mjs", import.meta.url));
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
  ["PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "TMPDIR"].includes(key.toUpperCase())));
const request = (id, method, params) => ({ jsonrpc: "2.0", id, method, ...(params === undefined ? {} : { params }) });
const init = (version, id = 2) => request(id, "initialize", { protocolVersion: version, capabilities: {},
  clientInfo: { name: "gena-p0-probe", version: "0.1.0" } });
const ready = { jsonrpc: "2.0", method: "notifications/initialized" };
const call = (id, name, args) => request(id, "tools/call", { name, arguments: args });
const encode = lines => lines.map(v => typeof v === "string" ? v : JSON.stringify(v)).join("\n") + "\n";
function run(plugin, dir, lines, childEnv = env, extra = []) {
  const result = spawnSync(process.execPath, [server, plugin, dir, ...extra], { input: encode(lines),
    encoding: "utf8", env: childEnv, timeout: 10_000, maxBuffer: 128 * 1024, windowsHide: true });
  assert.ifError(result.error);
  return { ...result, messages: result.stdout.trim() ? result.stdout.trim().split("\n").map(JSON.parse) : [] };
}
function executable(name) { return Bun.which(name) ?? undefined; }
function version(exe, name) {
  if (!exe) return "not found";
  const r = spawnSync(exe, ["-version"], { encoding: "utf8", env, timeout: 5_000, maxBuffer: 64 * 1024, windowsHide: true });
  return r.status === 0 ? (r.stdout.match(new RegExp("^" + name + " version ([^\\s]+)"))?.[1] ?? "unrecognized") : "unavailable";
}
let fixture;
try {
  assert(process.argv.slice(2).every(arg => arg === "--media"), "Unsupported probe option.");
  assert.equal(Bun.version, "1.5.0", "Use the pinned Bun runtime.");
  fixture = makeFixture();
  assert.equal(fixture.mode, "wal");
  const direct = openFixture(fixture.dir);
  try {
    assert.deepEqual(await direct.repository.findById(PROFILE.id), PROFILE);
    await assert.rejects(direct.repository.insert(PROFILE));
  } finally { direct.close(); }

  for (const [plugin, route] of Object.entries(ROUTES)) {
    const wrong = Object.values(ROUTES).find(x => x !== route);
    const result = run(plugin, fixture.dir, [
      request(1, "tools/list"), init("2025-11-25"), request(3, "tools/list"), ready,
      request(4, "tools/list"), call(5, "inspect_project", { id: PROFILE.id }),
      call(6, "check_route", route), call(7, "check_route", wrong),
      call(8, "check_route", { ...route, providerId: "unlisted-provider" }),
      call(9, "inspect_project", { id: PROFILE.id, extra: true }),
      call(10, "inspect_project", { id: "../private" }),
      call(11, "create_project", PROFILE), call(12, "inspect_project", { id: "unlisted" }),
      request(13, "unknown"), "{", request(14, "ping"), init("2025-11-25", 15)
    ]);
    assert.equal(result.status, 0, "Fixture process failed.");
    assert.equal(result.stderr, "");
    const responses = result.messages;
    assert.equal(responses.length, 16);
    assert(responses.every(r => r.jsonrpc === "2.0"));
    const by = id => responses.find(r => r.id === id);
    for (const id of [1, 3]) assert.equal(by(id).error.code, -32600);
    assert.equal(by(2).result.protocolVersion, "2025-11-25");
    assert.equal(by(2).result.serverInfo.name, "gena-p0-" + plugin);
    assert.deepEqual(by(4).result.tools.map(x => x.name), ["inspect_project", "check_route"]);
    assert(by(4).result.tools.every(x => x.annotations.readOnlyHint === true));
    for (const [id, value] of [[5, PROFILE], [6, route]]) {
      assert.equal(by(id).result.isError, false);
      assert.deepEqual(by(id).result.structuredContent, value);
      assert.deepEqual(JSON.parse(by(id).result.content[0].text), value);
    }
    for (const id of [7, 8, 9, 10, 11, 12]) assert.deepEqual(by(id).result, {
      content: [{ type: "text", text: "Fixture request denied." }], isError: true
    });
    assert.equal(by(13).error.code, -32601);
    assert.equal(by(null).error.code, -32700);
    assert.deepEqual(by(14).result, {});
    assert.equal(by(15).error.code, -32602);
    const incompatible = run(plugin, fixture.dir, [init("unsupported")]);
    assert.equal(incompatible.status, 0);
    assert.equal(incompatible.messages[0].error.code, -32602);
    console.log("PASS:", plugin, "legacy stdio discovery, synthetic SQLite reopen and negative cases");
  }
  // Exercise the exact configuration the creator will paste into the desktop host.
  const pilotTmp = mkdtempSync(join(fixture.dir, "desktop-test-"));
  const pilotEnv = { ...env, TMPDIR: pilotTmp, TMP: pilotTmp, TEMP: pilotTmp };
  for (const [plugin, route] of Object.entries(ROUTES)) {
    const launched = run(plugin, "--host-fixture", [init("2025-11-25"), ready,
      request(3, "tools/list"), call(4, "inspect_project", { id: PROFILE.id }),
      call(5, "check_route", route), call(6, "inspect_project", { id: "unlisted" })], pilotEnv);
    assert.equal(launched.status, 0);
    assert.equal(launched.stderr, "");
    assert.equal(launched.messages.length, 5);
    assert.deepEqual(launched.messages[1].result.tools.map(t => t.name), ["inspect_project", "check_route"]);
    assert.deepEqual(launched.messages[2].result.structuredContent, PROFILE);
    assert.deepEqual(launched.messages[3].result.structuredContent, route);
    assert.equal(launched.messages[4].result.isError, true);
    assert.deepEqual(readdirSync(pilotTmp), [], "Host synthetic temp must be removed after EOF.");
    console.log("PASS:", plugin, "self-seeding desktop launcher and EOF cleanup");
  }
  const badHost = run("not-a-plugin", "--host-fixture", [], pilotEnv);
  assert.equal(badHost.status, 1);
  const badArgs = run("writer", "--host-fixture", [], pilotEnv, ["unexpected"]);
  assert.equal(badArgs.status, 1);
  assert.deepEqual(readdirSync(pilotTmp), []);
  const configPath = fileURLToPath(new URL("./p0-desktop-config.mjs", import.meta.url));
  const configRun = spawnSync(process.execPath, [configPath], { encoding: "utf8", env, timeout: 10_000, maxBuffer: 64 * 1024 });
  assert.ifError(configRun.error);
  assert.equal(configRun.status, 0);
  assert.equal(configRun.stderr, "");
  const config = JSON.parse(configRun.stdout);
  assert.equal(config.runtime, Bun.version);
  assert.equal(config.platform, process.platform);
  assert.equal(config.architecture, process.arch);
  assert.deepEqual(Object.keys(config.servers), Object.keys(ROUTES).map(plugin => "gena-p0-" + plugin));
  for (const [plugin, entry] of Object.entries(config.servers)) {
    assert.equal(entry.command, process.execPath);
    assert.deepEqual(entry.args, [server, plugin.slice("gena-p0-".length), "--host-fixture"]);
    assert.equal(entry.type, "stdio");
    assert.deepEqual(Object.keys(entry).sort(), ["args", "command", "type"]);
  }
  console.log("PASS: desktop config values only (no configuration write or host registration)");
  const tooLong = run("writer", fixture.dir, ["x".repeat(16 * 1024 + 1)]);
  assert.equal(tooLong.status, 1);
  assert.equal(tooLong.messages[0].error.code, -32600);
  const tooMany = run("writer", fixture.dir, Array.from({ length: 65 }, () => ready));
  assert.equal(tooMany.status, 1);
  assert.equal(tooMany.messages[0].error.code, -32600);
  for (const [plugin, path] of [["unknown", fixture.dir], ["writer", join(fixture.dir, "not-a-fixture")]]) {
    const denied = run(plugin, path, []);
    assert.equal(denied.status, 1);
    assert.equal(denied.stdout, "");
    assert.equal(denied.stderr, "P0 fixture startup rejected.\n");
  }
  const ffmpeg = executable("ffmpeg"), ffprobe = executable("ffprobe");
  let playwright = "not resolved";
  try { import.meta.resolve("playwright"); playwright = "resolved only (browser not launched)"; } catch {}
  console.log(JSON.stringify({ platform: process.platform, architecture: process.arch, bun: Bun.version,
    sqlite: fixture.version, journal: fixture.mode, ffmpeg: version(ffmpeg, "ffmpeg"),
    ffprobe: version(ffprobe, "ffprobe"), playwright, host: "unverified", capcut: "unverified" }));
  if (process.argv.includes("--media")) {
    assert(ffmpeg && ffprobe, "FFmpeg and ffprobe required for --media.");
    const file = join(fixture.dir, "portrait.mp4");
    const options = { encoding: "utf8", env, timeout: 20_000, maxBuffer: 64 * 1024, windowsHide: true };
    const created = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-f", "lavfi",
      "-i", "color=c=black:s=360x640:r=30:d=0.4", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-n", file], options);
    assert.equal(created.status, 0, "Synthetic render failed.");
    const probed = spawnSync(ffprobe, ["-v", "error", "-select_streams", "v:0", "-show_entries",
      "stream=width,height,codec_name,pix_fmt,r_frame_rate,duration", "-of", "json", file], options);
    assert.equal(probed.status, 0, "Synthetic ffprobe failed.");
    const v = JSON.parse(probed.stdout).streams[0];
    assert.equal(v.width, 360); assert.equal(v.height, 640);
    assert.equal(v.codec_name, "h264"); assert.equal(v.pix_fmt, "yuv420p");
    assert.equal(v.r_frame_rate, "30/1"); assert(Math.abs(Number(v.duration) - 0.4) < 0.04);
    console.log("PASS: synthetic 9:16 H.264 media probe (not CapCut handoff).");
  }
  console.log("PASS: P0 limited fixture; actual host, provider, production persistence and editing remain pending.");
} finally { fixture?.cleanup(); }
