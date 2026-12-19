// Development-only synthetic data. Never point this adapter at a project database.
import { Database } from "bun:sqlite";
import { chmodSync, lstatSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, basename, join } from "node:path";

export const PROFILE = Object.freeze({
  id: "synthetic-story", episodeCount: 3, scenesPerEpisode: 40,
  maxEpisodeSeconds: 240, aspectRatio: "9:16"
});
export const ROUTES = Object.freeze({
  writer: Object.freeze({ capability: "TEXT_GENERATION", kind: "HOST_NATIVE", providerId: "fixture-native" }),
  assets: Object.freeze({ capability: "VIDEO_GENERATION", kind: "PLAYWRIGHT", providerId: "fixture-browser" }),
  editor: Object.freeze({ capability: "MEDIA_EDIT", kind: "LOCAL_TOOL", providerId: "fixture-local" })
});
const tempRoot = () => realpathSync(tmpdir());
const filename = "fixture.sqlite";

export function makeFixture() {
  const dir = mkdtempSync(join(tempRoot(), "gena-p0-"));
  let db;
  try {
    if (process.platform !== "win32") chmodSync(dir, 0o700);
    db = new Database(join(dir, filename), { create: true });
    const mode = db.query("PRAGMA journal_mode = WAL").get().journal_mode;
    const version = db.query("SELECT sqlite_version() AS version").get().version;
    db.exec("CREATE TABLE fixture (id TEXT PRIMARY KEY NOT NULL, profile TEXT NOT NULL)");
    db.transaction(() => db.query("INSERT INTO fixture VALUES (?, ?)").run(PROFILE.id, JSON.stringify(PROFILE)))();
    db.close(); db = undefined;
    return { dir, mode, version, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
  } catch (e) {
    db?.close();
    rmSync(dir, { recursive: true, force: true });
    throw e;
  }
}

export function openFixture(dir) {
  // Only a launcher-supplied, canonical, synthetic temp directory. No model path.
  if (typeof dir !== "string" || dirname(dir) !== tempRoot() ||
      !/^gena-p0-[A-Za-z0-9]+$/.test(basename(dir)) ||
      !lstatSync(dir).isDirectory() || realpathSync(dir) !== dir) throw new Error("Invalid fixture.");
  const file = join(dir, filename);
  for (const name of [file, file + "-wal", file + "-shm", file + "-journal"]) {
    try {
      const st = lstatSync(name);
      if (!st.isFile() || st.nlink !== 1 || realpathSync(name) !== name || st.size > 1024 * 1024)
        throw new Error("Invalid fixture.");
    } catch (e) {
      if (e.code !== "ENOENT" || name === file) throw e;
    }
  }
  const db = new Database(file, { readonly: true });
  try {
    // Reject noncanonical content and never return arbitrary stored data.
    const select = db.query("SELECT profile FROM fixture WHERE id = ?");
    if (select.get(PROFILE.id)?.profile !== JSON.stringify(PROFILE)) throw new Error("Invalid fixture.");
    return {
      close: () => db.close(),
      repository: Object.freeze({
        async findById(id) {
          return id === PROFILE.id && select.get(id)?.profile === JSON.stringify(PROFILE) ? PROFILE : undefined;
        },
        async insert() { throw new Error("Read-only fixture."); }
      })
    };
  } catch (e) { db.close(); throw e; }
}
