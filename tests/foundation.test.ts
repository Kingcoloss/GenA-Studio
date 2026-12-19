import test from "node:test";
import assert from "node:assert/strict";
import { createProjectProfile, parseRouteRequest } from "@short-media-studio/domain";
import { createStudioServices } from "@short-media-studio/application";
import { FixtureCapabilityRegistry, InMemoryProjectRepository } from "@short-media-studio/infrastructure";
import { createWriterPlugin } from "@short-media-studio/writer";
import { createAssetsPlugin } from "@short-media-studio/assets";
import { createEditorPlugin } from "@short-media-studio/editor";
import type { RouteRequest } from "@short-media-studio/domain";

const profile = { id: "synthetic-story", episodeCount: 3, scenesPerEpisode: 40,
  maxEpisodeSeconds: 240, aspectRatio: "9:16" };
const routes: RouteRequest[] = [
  { capability: "TEXT_GENERATION", kind: "HOST_NATIVE", providerId: "fixture-native" },
  { capability: "VIDEO_GENERATION", kind: "PLAYWRIGHT", providerId: "fixture-browser" },
  { capability: "MEDIA_EDIT", kind: "LOCAL_TOOL", providerId: "fixture-local" },
];
const setup = () => createStudioServices(new InMemoryProjectRepository(),
  new FixtureCapabilityRegistry(routes));

test("domain accepts 40 and 50 scene presets and freezes profile", () => {
  const p = createProjectProfile({ ...profile, scenesPerEpisode: 50 });
  assert.deepEqual(p, { ...profile, scenesPerEpisode: 50 });
  assert(Object.isFrozen(p));
  assert.equal(createProjectProfile(profile).scenesPerEpisode, 40);
});

test("domain rejects unsafe ID, malformed inputs and out-of-bounds count", () => {
  for (const input of [null, { ...profile, id: "../private" }, { ...profile, episodeCount: 0 },
    { ...profile, scenesPerEpisode: 1001 }, { ...profile, maxEpisodeSeconds: 1.5 },
    { ...profile, aspectRatio: "16:9" }]) {
    assert.throws(() => createProjectProfile(input), { code: "INVALID_PROJECT" });
  }
});

test("route domain rejects unknown capability, kind and unsafe provider ID", () => {
  for (const input of [{ ...routes[0], kind: "UNSAFE" },
    { ...routes[0], capability: "UNKNOWN" }, { ...routes[0], providerId: "../secret" }, undefined]) {
    assert.throws(() => parseRouteRequest(input), { code: "INVALID_ROUTE" });
  }
});

test("three independent inbound adapters read the same injected project", async () => {
  const services = setup();
  const created = await services.createProject(profile);
  const plugins = [createWriterPlugin(services), createAssetsPlugin(services), createEditorPlugin(services)];
  assert.deepEqual(plugins.map(p => p.id), ["writer", "assets", "editor"]);
  for (const plugin of plugins) assert.deepEqual(await plugin.inspectProject(profile.id), created);
});

test("duplicate creates are atomic within the fixture and never overwrite", async () => {
  const services = setup();
  const settled = await Promise.allSettled([
    services.createProject(profile), services.createProject({ ...profile, scenesPerEpisode: 50 })
  ]);
  assert.equal(settled.filter(r => r.status === "fulfilled").length, 1);
  const failure = settled.find(r => r.status === "rejected");
  assert.equal(failure?.status === "rejected" && failure.reason.code, "PROJECT_EXISTS");
  const success = settled.find(r => r.status === "fulfilled");
  assert.deepEqual(await services.inspectProject(profile.id),
    success?.status === "fulfilled" && success.value);
});

test("missing project is typed and invalid ID is rejected without lookup", async () => {
  const services = setup();
  await assert.rejects(() => services.inspectProject(profile.id), { code: "PROJECT_NOT_FOUND" });
  await assert.rejects(() => services.inspectProject("../secret"), { code: "INVALID_PROJECT" });
});

test("each interface selects only its explicit fixture capability", async () => {
  const services = setup();
  assert.deepEqual(await createWriterPlugin(services).checkRoute(routes[0]), routes[0]);
  assert.deepEqual(await createAssetsPlugin(services).checkRoute(routes[1]), routes[1]);
  assert.deepEqual(await createEditorPlugin(services).checkRoute(routes[2]), routes[2]);
});

test("no silent fallback or cross-plugin route", async () => {
  const services = setup();
  await assert.rejects(() => createAssetsPlugin(services).checkRoute(routes[0]),
    { code: "UNSUPPORTED_CAPABILITY" });
  await assert.rejects(() => createWriterPlugin(services).checkRoute({
    ...routes[0], kind: "MCP"
  }), { code: "UNSUPPORTED_CAPABILITY" });
  await assert.rejects(() => createEditorPlugin(services).checkRoute({
    capability: "CAPCUT_HANDOFF", kind: "MCP", providerId: "fixture-capcut"
  }), { code: "UNSUPPORTED_CAPABILITY" });
});

test("ports can be replaced; cross-plugin rejection never probes adapter", async () => {
  let probes = 0;
  const services = createStudioServices(new InMemoryProjectRepository(), {
    async supports() { probes++; return false; }
  });
  const writer = createWriterPlugin(services);
  await assert.rejects(() => writer.checkRoute(routes[1]), { code: "UNSUPPORTED_CAPABILITY" });
  assert.equal(probes, 0);
  await assert.rejects(() => writer.checkRoute(routes[0]), { code: "UNSUPPORTED_CAPABILITY" });
  assert.equal(probes, 1);
});
