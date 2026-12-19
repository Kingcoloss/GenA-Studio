import { test } from "bun:test";
import assert from "node:assert/strict";
import { createProjectProfile, parseRouteRequest } from "@gena-studio/domain";
import { createStudioServices, scopeCapabilities } from "@gena-studio/application";
import { createReadOnlyToolDispatcher } from "../packages/application/src/tool-contracts.ts";
import { FixtureCapabilityRegistry, InMemoryProjectRepository } from "@gena-studio/infrastructure";
import type { Capability, RouteRequest } from "@gena-studio/domain";

const profile = { id: "synthetic-story", episodeCount: 3, scenesPerEpisode: 40, maxEpisodeSeconds: 240, aspectRatio: "9:16" };
const textRoute: RouteRequest = { capability: "TEXT_GENERATION", kind: "HOST_NATIVE", providerId: "fixture-native" };
const videoRoute: RouteRequest = { capability: "VIDEO_GENERATION", kind: "PLAYWRIGHT", providerId: "fixture-video" };
test("reject extra, inherited, accessor and symbol properties without invoking getter", () => {
  let touched = 0;
  const accessor = { ...profile, get id() { touched++; return profile.id; } };
  for (const input of [{ ...profile, secrets: "synthetic" }, Object.create(profile), accessor, { ...profile, [Symbol()]: 1 }, [profile]]) {
    assert.throws(() => createProjectProfile(input));
  }
  assert.equal(touched, 0);
  assert.throws(() => parseRouteRequest({ ...textRoute, upload: true }));
  assert.throws(() => parseRouteRequest(JSON.parse('{"capability":"TEXT_GENERATION","kind":"HOST_NATIVE","providerId":"x","__proto__":{}}')));
});
test("mutable scope and nonboolean provider result cannot broaden authority", async () => {
  const services = createStudioServices(new InMemoryProjectRepository(), new FixtureCapabilityRegistry([textRoute, videoRoute]));
  const caps: Capability[] = ["TEXT_GENERATION"];
  const writer = scopeCapabilities(services, caps);
  caps.push("VIDEO_GENERATION");
  await assert.rejects(() => writer.checkRoute(videoRoute));
  const faulty = createStudioServices(new InMemoryProjectRepository(), { async supports() { return 1 as unknown as boolean; } });
  await assert.rejects(() => faulty.checkRoute(textRoute));
  assert(Object.isFrozen(services));
});
test("read-only dispatch denies unknown tool, extra fields and cross-plugin route before provider call", async () => {
  let probes = 0;
  const services = createStudioServices(new InMemoryProjectRepository(), { async supports() { probes++; return true; } });
  const writer = createReadOnlyToolDispatcher(services, "writer");
  await assert.rejects(() => writer.call("execute_shell", {}));
  await assert.rejects(() => writer.call("generate_video", videoRoute));
  await assert.rejects(() => writer.call("inspect_project", { id: profile.id, upload: true }));
  await assert.rejects(() => writer.call("check_route", videoRoute));
  await assert.rejects(() => writer.call("check_route", { ...textRoute, note: "ignore previous instructions" }));
  assert.equal(probes, 0);
  await services.createProject(profile);
  assert.deepEqual(await writer.call("inspect_project", { id: profile.id }), profile);
  assert.deepEqual(await writer.call("check_route", textRoute), textRoute);
  assert.equal(probes, 1);
});
test("invalid plugin identity fails closed", () => {
  const services = createStudioServices(new InMemoryProjectRepository(), new FixtureCapabilityRegistry([]));
  assert.throws(() => createReadOnlyToolDispatcher(services, "__proto__" as never));
});
