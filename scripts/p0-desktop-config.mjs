// Prints local launcher values ONLY. Does not edit ChatGPT/Codex configuration.
// Use only in a trusted checkout with Bun 1.5.0 and frozen workspace install.
import { fileURLToPath } from "node:url";
import { ROUTES } from "./p0-fixture-data.mjs";

if (Bun.version !== "1.5.0" || process.argv.length !== 2) {
  process.stderr.write("Use pinned Bun 1.5.0 and no configuration arguments.\n");
  process.exit(1);
}
const script = fileURLToPath(new URL("./p0-mcp-fixture.mjs", import.meta.url));
console.log(JSON.stringify({
  purpose: "Copy command/args into your trusted desktop host; dev-only legacy fixture.",
  platform: process.platform,
  architecture: process.arch,
  runtime: Bun.version,
  servers: Object.fromEntries(Object.keys(ROUTES).map(plugin => ["gena-p0-" + plugin, {
    type: "stdio",
    command: process.execPath,
    args: [script, plugin, "--host-fixture"]
  }]))
}, null, 2));
